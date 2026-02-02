"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialAuditService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const financial_audit_log_entity_1 = require("../entities/financial-audit-log.entity");
let FinancialAuditService = class FinancialAuditService {
    constructor(auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }
    async log(createDto) {
        const auditLog = this.auditLogRepository.create(createDto);
        return this.auditLogRepository.save(auditLog);
    }
    async findAll(query = {}) {
        const { operation_type, entity_type, entity_id, user_id, operator_id, start_date, end_date, risk_level, page = 1, limit = 20 } = query;
        const queryBuilder = this.auditLogRepository
            .createQueryBuilder('log')
            .leftJoinAndSelect('log.user', 'user')
            .leftJoinAndSelect('log.operator', 'operator');
        if (operation_type) {
            queryBuilder.andWhere('log.operation_type = :operation_type', { operation_type });
        }
        if (entity_type) {
            queryBuilder.andWhere('log.entity_type = :entity_type', { entity_type });
        }
        if (entity_id) {
            queryBuilder.andWhere('log.entity_id = :entity_id', { entity_id });
        }
        if (user_id) {
            queryBuilder.andWhere('log.user_id = :user_id', { user_id });
        }
        if (operator_id) {
            queryBuilder.andWhere('log.operator_id = :operator_id', { operator_id });
        }
        if (start_date && end_date) {
            queryBuilder.andWhere('log.created_at BETWEEN :start_date AND :end_date', {
                start_date,
                end_date
            });
        }
        const total = await queryBuilder.getCount();
        let logs = await queryBuilder
            .orderBy('log.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();
        if (risk_level) {
            logs = logs.filter(log => log.risk_level === risk_level);
        }
        return { logs, total, page, limit };
    }
    async findByEntity(entity_type, entity_id) {
        return this.auditLogRepository.find({
            where: { entity_type, entity_id },
            relations: ['user', 'operator'],
            order: { created_at: 'DESC' }
        });
    }
    async findByUser(user_id, limit = 50) {
        return this.auditLogRepository.find({
            where: { user_id },
            relations: ['operator'],
            order: { created_at: 'DESC' },
            take: limit
        });
    }
    async findByOperator(operator_id, limit = 50) {
        return this.auditLogRepository.find({
            where: { operator_id },
            relations: ['user'],
            order: { created_at: 'DESC' },
            take: limit
        });
    }
    async getStatistics(start_date, end_date) {
        const queryBuilder = this.auditLogRepository.createQueryBuilder('log');
        if (start_date && end_date) {
            queryBuilder.where('log.created_at BETWEEN :start_date AND :end_date', {
                start_date,
                end_date
            });
        }
        const total = await queryBuilder.getCount();
        const operationStats = await queryBuilder
            .select('log.operation_type', 'operation_type')
            .addSelect('COUNT(*)', 'count')
            .groupBy('log.operation_type')
            .getRawMany();
        const entityStats = await queryBuilder
            .select('log.entity_type', 'entity_type')
            .addSelect('COUNT(*)', 'count')
            .groupBy('log.entity_type')
            .getRawMany();
        const allLogs = await queryBuilder.getMany();
        const riskStats = {
            low: allLogs.filter(log => log.risk_level === 'low').length,
            medium: allLogs.filter(log => log.risk_level === 'medium').length,
            high: allLogs.filter(log => log.risk_level === 'high').length,
        };
        const operatorStats = await queryBuilder
            .select('log.operator_id', 'operator_id')
            .addSelect('COUNT(*)', 'count')
            .groupBy('log.operator_id')
            .orderBy('count', 'DESC')
            .limit(10)
            .getRawMany();
        return {
            total_logs: total,
            operations_by_type: operationStats,
            operations_by_entity: entityStats,
            risk_distribution: riskStats,
            top_operators: operatorStats,
        };
    }
    async getRecentHighRiskOperations(limit = 20) {
        const logs = await this.auditLogRepository.find({
            relations: ['user', 'operator'],
            order: { created_at: 'DESC' },
            take: 100
        });
        return logs
            .filter(log => log.risk_level === 'high')
            .slice(0, limit);
    }
    async getOperationTimeline(entity_type, entity_id) {
        return this.auditLogRepository.find({
            where: { entity_type, entity_id },
            relations: ['user', 'operator'],
            order: { created_at: 'ASC' }
        });
    }
    async searchLogs(searchTerm, limit = 50) {
        return this.auditLogRepository
            .createQueryBuilder('log')
            .leftJoinAndSelect('log.user', 'user')
            .leftJoinAndSelect('log.operator', 'operator')
            .where('log.entity_type LIKE :search', { search: `%${searchTerm}%` })
            .orWhere('user.username LIKE :search', { search: `%${searchTerm}%` })
            .orWhere('operator.username LIKE :search', { search: `%${searchTerm}%` })
            .orderBy('log.created_at', 'DESC')
            .take(limit)
            .getMany();
    }
    async getDailyOperationCounts(days = 30) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);
        const results = await this.auditLogRepository
            .createQueryBuilder('log')
            .select('DATE(log.created_at)', 'date')
            .addSelect('COUNT(*)', 'count')
            .where('log.created_at BETWEEN :start_date AND :end_date', {
            start_date: startDate,
            end_date: endDate
        })
            .groupBy('DATE(log.created_at)')
            .orderBy('date', 'ASC')
            .getRawMany();
        return results.map(result => ({
            date: result.date,
            count: parseInt(result.count)
        }));
    }
    async getOperatorActivity(operator_id, days = 30) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);
        const total = await this.auditLogRepository.count({
            where: {
                operator_id,
                created_at: (0, typeorm_2.Between)(startDate, endDate)
            }
        });
        const operationTypes = await this.auditLogRepository
            .createQueryBuilder('log')
            .select('log.operation_type', 'operation_type')
            .addSelect('COUNT(*)', 'count')
            .where('log.operator_id = :operator_id', { operator_id })
            .andWhere('log.created_at BETWEEN :start_date AND :end_date', {
            start_date: startDate,
            end_date: endDate
        })
            .groupBy('log.operation_type')
            .getRawMany();
        return {
            total_operations: total,
            operations_by_type: operationTypes,
            period: { start_date: startDate, end_date: endDate }
        };
    }
    async exportLogs(query = {}) {
        const { logs } = await this.findAll({ ...query, limit: 10000 });
        return logs;
    }
};
exports.FinancialAuditService = FinancialAuditService;
exports.FinancialAuditService = FinancialAuditService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(financial_audit_log_entity_1.FinancialAuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FinancialAuditService);
//# sourceMappingURL=financial-audit.service.js.map