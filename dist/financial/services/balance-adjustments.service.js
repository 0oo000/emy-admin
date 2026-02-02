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
exports.BalanceAdjustmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const balance_adjustment_entity_1 = require("../entities/balance-adjustment.entity");
const financial_audit_service_1 = require("./financial-audit.service");
const financial_audit_log_entity_1 = require("../entities/financial-audit-log.entity");
let BalanceAdjustmentsService = class BalanceAdjustmentsService {
    constructor(balanceAdjustmentRepository, financialAuditService) {
        this.balanceAdjustmentRepository = balanceAdjustmentRepository;
        this.financialAuditService = financialAuditService;
    }
    async create(createDto) {
        const { user_id, type, amount, operator_id } = createDto;
        if (amount <= 0) {
            throw new common_1.BadRequestException('调整金额必须大于0');
        }
        const currentBalance = await this.getUserBalance(user_id);
        let afterBalance;
        if (type === balance_adjustment_entity_1.BalanceAdjustmentType.INCREASE) {
            afterBalance = currentBalance + amount;
        }
        else {
            afterBalance = currentBalance - amount;
            if (afterBalance < 0) {
                throw new common_1.BadRequestException('余额不足，无法执行减少操作');
            }
        }
        const adjustment = this.balanceAdjustmentRepository.create({
            ...createDto,
            before_balance: currentBalance,
            after_balance: afterBalance,
            approval_status: this.requiresApproval(amount)
                ? balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.PENDING
                : balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.APPROVED,
        });
        const savedAdjustment = await this.balanceAdjustmentRepository.save(adjustment);
        if (!this.requiresApproval(amount)) {
            await this.executeAdjustment(savedAdjustment);
        }
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.BALANCE_ADJUSTMENT,
            entity_type: 'balance_adjustment',
            entity_id: savedAdjustment.id,
            user_id,
            operator_id,
            after_data: savedAdjustment,
        });
        return savedAdjustment;
    }
    async findAll(query = {}) {
        const { user_id, type, reason, approval_status, operator_id, start_date, end_date, page = 1, limit = 20 } = query;
        const queryBuilder = this.balanceAdjustmentRepository
            .createQueryBuilder('adjustment')
            .leftJoinAndSelect('adjustment.user', 'user')
            .leftJoinAndSelect('adjustment.operator', 'operator')
            .leftJoinAndSelect('adjustment.approver', 'approver');
        if (user_id) {
            queryBuilder.andWhere('adjustment.user_id = :user_id', { user_id });
        }
        if (type) {
            queryBuilder.andWhere('adjustment.type = :type', { type });
        }
        if (reason) {
            queryBuilder.andWhere('adjustment.reason = :reason', { reason });
        }
        if (approval_status) {
            queryBuilder.andWhere('adjustment.approval_status = :approval_status', { approval_status });
        }
        if (operator_id) {
            queryBuilder.andWhere('adjustment.operator_id = :operator_id', { operator_id });
        }
        if (start_date && end_date) {
            queryBuilder.andWhere('adjustment.created_at BETWEEN :start_date AND :end_date', {
                start_date,
                end_date
            });
        }
        const total = await queryBuilder.getCount();
        const adjustments = await queryBuilder
            .orderBy('adjustment.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();
        return { adjustments, total, page, limit };
    }
    async findOne(id) {
        const adjustment = await this.balanceAdjustmentRepository.findOne({
            where: { id },
            relations: ['user', 'operator', 'approver']
        });
        if (!adjustment) {
            throw new common_1.NotFoundException('余额调整记录不存在');
        }
        return adjustment;
    }
    async approve(id, approveDto) {
        const adjustment = await this.findOne(id);
        if (adjustment.approval_status !== balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.PENDING) {
            throw new common_1.BadRequestException('该调整记录已经被处理');
        }
        const beforeData = { ...adjustment };
        adjustment.approval_status = approveDto.approval_status;
        adjustment.approved_by = approveDto.approved_by;
        adjustment.approved_at = new Date();
        adjustment.approval_note = approveDto.approval_note;
        const savedAdjustment = await this.balanceAdjustmentRepository.save(adjustment);
        if (approveDto.approval_status === balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.APPROVED) {
            await this.executeAdjustment(savedAdjustment);
        }
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.BALANCE_ADJUSTMENT,
            entity_type: 'balance_adjustment',
            entity_id: savedAdjustment.id,
            user_id: adjustment.user_id,
            operator_id: approveDto.approved_by,
            before_data: beforeData,
            after_data: savedAdjustment,
            changes: {
                approval_status: {
                    from: beforeData.approval_status,
                    to: savedAdjustment.approval_status
                }
            },
        });
        return savedAdjustment;
    }
    async getPendingApprovals() {
        return this.balanceAdjustmentRepository.find({
            where: { approval_status: balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.PENDING },
            relations: ['user', 'operator'],
            order: { created_at: 'ASC' }
        });
    }
    async getStatistics() {
        const total = await this.balanceAdjustmentRepository.count();
        const pending = await this.balanceAdjustmentRepository.count({
            where: { approval_status: balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.PENDING }
        });
        const approved = await this.balanceAdjustmentRepository.count({
            where: { approval_status: balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.APPROVED }
        });
        const rejected = await this.balanceAdjustmentRepository.count({
            where: { approval_status: balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.REJECTED }
        });
        const amountStats = await this.balanceAdjustmentRepository
            .createQueryBuilder('adjustment')
            .select('adjustment.type', 'type')
            .addSelect('SUM(adjustment.amount)', 'total_amount')
            .addSelect('COUNT(*)', 'count')
            .where('adjustment.approval_status = :status', { status: balance_adjustment_entity_1.BalanceAdjustmentApprovalStatus.APPROVED })
            .groupBy('adjustment.type')
            .getRawMany();
        const reasonStats = await this.balanceAdjustmentRepository
            .createQueryBuilder('adjustment')
            .select('adjustment.reason', 'reason')
            .addSelect('COUNT(*)', 'count')
            .groupBy('adjustment.reason')
            .getRawMany();
        return {
            total_adjustments: total,
            pending_approvals: pending,
            approved_adjustments: approved,
            rejected_adjustments: rejected,
            amount_by_type: amountStats,
            adjustments_by_reason: reasonStats,
        };
    }
    async getUserAdjustmentHistory(user_id, limit = 10) {
        return this.balanceAdjustmentRepository.find({
            where: { user_id },
            relations: ['operator', 'approver'],
            order: { created_at: 'DESC' },
            take: limit
        });
    }
    requiresApproval(amount) {
        return amount >= 1000;
    }
    async getUserBalance(user_id) {
        return 1000;
    }
    async executeAdjustment(adjustment) {
        console.log(`执行余额调整: 用户${adjustment.user_id}, ${adjustment.type} ¥${adjustment.amount}`);
    }
    async validateAdjustment(createDto) {
        const { user_id, type, amount } = createDto;
        if (amount <= 0) {
            return { valid: false, message: '调整金额必须大于0' };
        }
        if (type === balance_adjustment_entity_1.BalanceAdjustmentType.DECREASE) {
            const currentBalance = await this.getUserBalance(user_id);
            if (currentBalance < amount) {
                return { valid: false, message: '用户余额不足' };
            }
        }
        const requiresApproval = this.requiresApproval(amount);
        return {
            valid: true,
            requires_approval: requiresApproval,
        };
    }
};
exports.BalanceAdjustmentsService = BalanceAdjustmentsService;
exports.BalanceAdjustmentsService = BalanceAdjustmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(balance_adjustment_entity_1.BalanceAdjustment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        financial_audit_service_1.FinancialAuditService])
], BalanceAdjustmentsService);
//# sourceMappingURL=balance-adjustments.service.js.map