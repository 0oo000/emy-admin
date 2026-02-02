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
exports.RedemptionCodesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const redemption_code_entity_1 = require("../entities/redemption-code.entity");
const redemption_code_batch_entity_1 = require("../entities/redemption-code-batch.entity");
const financial_audit_service_1 = require("./financial-audit.service");
const financial_audit_log_entity_1 = require("../entities/financial-audit-log.entity");
let RedemptionCodesService = class RedemptionCodesService {
    constructor(redemptionCodeRepository, redemptionCodeBatchRepository, financialAuditService) {
        this.redemptionCodeRepository = redemptionCodeRepository;
        this.redemptionCodeBatchRepository = redemptionCodeBatchRepository;
        this.financialAuditService = financialAuditService;
    }
    async createBatch(createDto) {
        const batch_id = this.generateBatchId();
        const batch = this.redemptionCodeBatchRepository.create({
            batch_id,
            name: createDto.name,
            description: createDto.description,
            type: createDto.type,
            value: createDto.value,
            plan_id: createDto.plan_id,
            custom_config: createDto.custom_config,
            total_count: createDto.count,
            expires_at: createDto.expires_at,
            created_by: createDto.created_by,
        });
        const savedBatch = await this.redemptionCodeBatchRepository.save(batch);
        const codes = [];
        for (let i = 0; i < createDto.count; i++) {
            const code = this.redemptionCodeRepository.create({
                code: this.generateRedemptionCode(),
                batch_id,
                type: createDto.type,
                value: createDto.value,
                plan_id: createDto.plan_id,
                custom_config: createDto.custom_config,
                expires_at: createDto.expires_at,
                created_by: createDto.created_by,
            });
            codes.push(code);
        }
        const savedCodes = await this.redemptionCodeRepository.save(codes);
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.REDEMPTION_CODE_CREATE,
            entity_type: 'redemption_code_batch',
            entity_id: savedBatch.id,
            operator_id: createDto.created_by,
            after_data: { batch: savedBatch, codes_count: savedCodes.length },
        });
        return { batch: savedBatch, codes: savedCodes };
    }
    async findAllBatches(query = {}) {
        const { page = 1, limit = 20, search, type } = query;
        const queryBuilder = this.redemptionCodeBatchRepository
            .createQueryBuilder('batch')
            .leftJoinAndSelect('batch.creator', 'creator');
        if (search) {
            queryBuilder.andWhere('(batch.name LIKE :search OR batch.description LIKE :search OR batch.batch_id LIKE :search)', { search: `%${search}%` });
        }
        if (type) {
            queryBuilder.andWhere('batch.type = :type', { type });
        }
        const total = await queryBuilder.getCount();
        const batches = await queryBuilder
            .orderBy('batch.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();
        return { batches, total, page, limit };
    }
    async findAllCodes(query = {}) {
        const { batch_id, type, status, search, page = 1, limit = 20 } = query;
        const queryBuilder = this.redemptionCodeRepository
            .createQueryBuilder('code')
            .leftJoinAndSelect('code.user', 'user')
            .leftJoinAndSelect('code.creator', 'creator');
        if (batch_id) {
            queryBuilder.andWhere('code.batch_id = :batch_id', { batch_id });
        }
        if (type) {
            queryBuilder.andWhere('code.type = :type', { type });
        }
        if (status) {
            queryBuilder.andWhere('code.status = :status', { status });
        }
        if (search) {
            queryBuilder.andWhere('code.code LIKE :search', { search: `%${search}%` });
        }
        const total = await queryBuilder.getCount();
        const codes = await queryBuilder
            .orderBy('code.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();
        return { codes, total, page, limit };
    }
    async findByCode(code) {
        const redemptionCode = await this.redemptionCodeRepository.findOne({
            where: { code },
            relations: ['user', 'creator']
        });
        if (!redemptionCode) {
            throw new common_1.NotFoundException('兑换码不存在');
        }
        return redemptionCode;
    }
    async use(useDto) {
        const { code, user_id } = useDto;
        const redemptionCode = await this.findByCode(code);
        if (!redemptionCode.is_available) {
            if (redemptionCode.status === redemption_code_entity_1.RedemptionCodeStatus.USED) {
                throw new common_1.BadRequestException('兑换码已被使用');
            }
            if (redemptionCode.status === redemption_code_entity_1.RedemptionCodeStatus.EXPIRED) {
                throw new common_1.BadRequestException('兑换码已过期');
            }
            if (redemptionCode.status === redemption_code_entity_1.RedemptionCodeStatus.DISABLED) {
                throw new common_1.BadRequestException('兑换码已被禁用');
            }
            throw new common_1.BadRequestException('兑换码不可用');
        }
        redemptionCode.status = redemption_code_entity_1.RedemptionCodeStatus.USED;
        redemptionCode.used_by = user_id;
        redemptionCode.used_at = new Date();
        const savedCode = await this.redemptionCodeRepository.save(redemptionCode);
        await this.redemptionCodeBatchRepository
            .createQueryBuilder()
            .update()
            .set({ used_count: () => 'used_count + 1' })
            .where('batch_id = :batch_id', { batch_id: redemptionCode.batch_id })
            .execute();
        const result = await this.executeRedemption(redemptionCode, user_id);
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.REDEMPTION_CODE_USE,
            entity_type: 'redemption_code',
            entity_id: savedCode.id,
            user_id,
            operator_id: user_id,
            before_data: { status: redemption_code_entity_1.RedemptionCodeStatus.UNUSED },
            after_data: savedCode,
            changes: { status: { from: redemption_code_entity_1.RedemptionCodeStatus.UNUSED, to: redemption_code_entity_1.RedemptionCodeStatus.USED } },
        });
        return { code: savedCode, result };
    }
    async validateCode(code) {
        try {
            const redemptionCode = await this.findByCode(code);
            if (!redemptionCode.is_available) {
                let message = '兑换码不可用';
                if (redemptionCode.status === redemption_code_entity_1.RedemptionCodeStatus.USED) {
                    message = '兑换码已被使用';
                }
                else if (redemptionCode.is_expired) {
                    message = '兑换码已过期';
                }
                return { valid: false, message };
            }
            return {
                valid: true,
                code_info: redemptionCode,
            };
        }
        catch (error) {
            return { valid: false, message: '兑换码不存在' };
        }
    }
    async getStatistics() {
        const totalBatches = await this.redemptionCodeBatchRepository.count();
        const totalCodes = await this.redemptionCodeRepository.count();
        const usedCodes = await this.redemptionCodeRepository.count({
            where: { status: redemption_code_entity_1.RedemptionCodeStatus.USED }
        });
        const expiredCodes = await this.redemptionCodeRepository.count({
            where: { status: redemption_code_entity_1.RedemptionCodeStatus.EXPIRED }
        });
        const typeStats = await this.redemptionCodeRepository
            .createQueryBuilder('code')
            .select('code.type', 'type')
            .addSelect('COUNT(*)', 'count')
            .groupBy('code.type')
            .getRawMany();
        return {
            total_batches: totalBatches,
            total_codes: totalCodes,
            used_codes: usedCodes,
            expired_codes: expiredCodes,
            available_codes: totalCodes - usedCodes - expiredCodes,
            usage_rate: totalCodes > 0 ? (usedCodes / totalCodes) * 100 : 0,
            type_distribution: typeStats,
        };
    }
    generateBatchId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `BATCH_${timestamp}_${random}`.toUpperCase();
    }
    generateRedemptionCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = 'RC';
        for (let i = 0; i < 10; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
    async executeRedemption(code, user_id) {
        switch (code.type) {
            case redemption_code_entity_1.RedemptionCodeType.BALANCE:
                return { type: 'balance', amount: code.value };
            case redemption_code_entity_1.RedemptionCodeType.PLAN:
                return { type: 'plan', plan_id: code.plan_id };
            case redemption_code_entity_1.RedemptionCodeType.DAYS:
                return { type: 'days', days: code.value };
            case redemption_code_entity_1.RedemptionCodeType.CUSTOM:
                return { type: 'custom', config: code.custom_config };
            default:
                throw new common_1.BadRequestException('未知的兑换码类型');
        }
    }
};
exports.RedemptionCodesService = RedemptionCodesService;
exports.RedemptionCodesService = RedemptionCodesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(redemption_code_entity_1.RedemptionCode)),
    __param(1, (0, typeorm_1.InjectRepository)(redemption_code_batch_entity_1.RedemptionCodeBatch)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        financial_audit_service_1.FinancialAuditService])
], RedemptionCodesService);
//# sourceMappingURL=redemption-codes.service.js.map