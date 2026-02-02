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
exports.DiscountCodesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const discount_code_entity_1 = require("../entities/discount-code.entity");
const discount_code_usage_entity_1 = require("../entities/discount-code-usage.entity");
const financial_audit_service_1 = require("./financial-audit.service");
const financial_audit_log_entity_1 = require("../entities/financial-audit-log.entity");
let DiscountCodesService = class DiscountCodesService {
    constructor(discountCodeRepository, discountCodeUsageRepository, financialAuditService) {
        this.discountCodeRepository = discountCodeRepository;
        this.discountCodeUsageRepository = discountCodeUsageRepository;
        this.financialAuditService = financialAuditService;
    }
    async create(createDto) {
        const existingCode = await this.discountCodeRepository.findOne({
            where: { code: createDto.code }
        });
        if (existingCode) {
            throw new common_1.BadRequestException('优惠码已存在');
        }
        if (createDto.start_date >= createDto.end_date) {
            throw new common_1.BadRequestException('开始时间必须早于结束时间');
        }
        if (createDto.type === discount_code_entity_1.DiscountCodeType.PERCENTAGE && createDto.value > 100) {
            throw new common_1.BadRequestException('百分比优惠不能超过100%');
        }
        const discountCode = this.discountCodeRepository.create(createDto);
        const savedCode = await this.discountCodeRepository.save(discountCode);
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
            entity_type: 'discount_code',
            entity_id: savedCode.id,
            operator_id: createDto.created_by,
            after_data: savedCode,
        });
        return savedCode;
    }
    async findAll(query = {}) {
        const { status, type, search, start_date, end_date, created_by, page = 1, limit = 20 } = query;
        const queryBuilder = this.discountCodeRepository
            .createQueryBuilder('code')
            .leftJoinAndSelect('code.creator', 'creator')
            .leftJoinAndSelect('code.usages', 'usages');
        if (status) {
            queryBuilder.andWhere('code.status = :status', { status });
        }
        if (type) {
            queryBuilder.andWhere('code.type = :type', { type });
        }
        if (search) {
            queryBuilder.andWhere('(code.code LIKE :search OR code.name LIKE :search OR code.description LIKE :search)', { search: `%${search}%` });
        }
        if (start_date && end_date) {
            queryBuilder.andWhere('code.created_at BETWEEN :start_date AND :end_date', {
                start_date,
                end_date
            });
        }
        if (created_by) {
            queryBuilder.andWhere('code.created_by = :created_by', { created_by });
        }
        const total = await queryBuilder.getCount();
        const codes = await queryBuilder
            .orderBy('code.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();
        return { codes, total, page, limit };
    }
    async findOne(id) {
        const code = await this.discountCodeRepository.findOne({
            where: { id },
            relations: ['creator', 'usages', 'usages.user']
        });
        if (!code) {
            throw new common_1.NotFoundException('优惠码不存在');
        }
        return code;
    }
    async findByCode(code) {
        const discountCode = await this.discountCodeRepository.findOne({
            where: { code },
            relations: ['usages']
        });
        if (!discountCode) {
            throw new common_1.NotFoundException('优惠码不存在');
        }
        return discountCode;
    }
    async update(id, updateDto, operator_id) {
        const code = await this.findOne(id);
        const beforeData = { ...code };
        if (updateDto.start_date && updateDto.end_date && updateDto.start_date >= updateDto.end_date) {
            throw new common_1.BadRequestException('开始时间必须早于结束时间');
        }
        if (updateDto.type === discount_code_entity_1.DiscountCodeType.PERCENTAGE && updateDto.value && updateDto.value > 100) {
            throw new common_1.BadRequestException('百分比优惠不能超过100%');
        }
        Object.assign(code, updateDto);
        const savedCode = await this.discountCodeRepository.save(code);
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
            entity_type: 'discount_code',
            entity_id: savedCode.id,
            operator_id,
            before_data: beforeData,
            after_data: savedCode,
            changes: this.getChanges(beforeData, savedCode),
        });
        return savedCode;
    }
    async use(useDto) {
        const { code, user_id, original_amount, order_id } = useDto;
        const discountCode = await this.findByCode(code);
        if (!discountCode.is_active) {
            throw new common_1.BadRequestException('优惠码不可用');
        }
        const userUsageCount = await this.discountCodeUsageRepository.count({
            where: {
                discount_code_id: discountCode.id,
                user_id
            }
        });
        if (userUsageCount >= discountCode.user_limit) {
            throw new common_1.BadRequestException('已达到使用次数限制');
        }
        if (original_amount < discountCode.min_amount) {
            throw new common_1.BadRequestException(`最小消费金额为¥${discountCode.min_amount}`);
        }
        let discount_amount = 0;
        if (discountCode.type === discount_code_entity_1.DiscountCodeType.PERCENTAGE) {
            discount_amount = (original_amount * discountCode.value) / 100;
        }
        else if (discountCode.type === discount_code_entity_1.DiscountCodeType.FIXED_AMOUNT) {
            discount_amount = discountCode.value;
        }
        if (discountCode.max_discount && discount_amount > discountCode.max_discount) {
            discount_amount = discountCode.max_discount;
        }
        discount_amount = Math.min(discount_amount, original_amount);
        const final_amount = original_amount - discount_amount;
        const usage = this.discountCodeUsageRepository.create({
            discount_code_id: discountCode.id,
            user_id,
            order_id,
            original_amount,
            discount_amount,
            final_amount,
        });
        const savedUsage = await this.discountCodeUsageRepository.save(usage);
        await this.discountCodeRepository.update(discountCode.id, {
            used_count: discountCode.used_count + 1
        });
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.DISCOUNT_CODE_USE,
            entity_type: 'discount_code_usage',
            entity_id: savedUsage.id,
            user_id,
            operator_id: user_id,
            after_data: savedUsage,
        });
        return { usage: savedUsage, discount_amount, final_amount };
    }
    async delete(id, operator_id) {
        const code = await this.findOne(id);
        const usageCount = await this.discountCodeUsageRepository.count({
            where: { discount_code_id: id }
        });
        if (usageCount > 0) {
            throw new common_1.BadRequestException('该优惠码已被使用，无法删除');
        }
        await this.discountCodeRepository.remove(code);
        await this.financialAuditService.log({
            operation_type: financial_audit_log_entity_1.FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
            entity_type: 'discount_code',
            entity_id: id,
            operator_id,
            before_data: code,
        });
    }
    async validateCode(code, user_id, amount) {
        try {
            const discountCode = await this.findByCode(code);
            if (!discountCode.is_active) {
                return { valid: false, message: '优惠码不可用' };
            }
            const userUsageCount = await this.discountCodeUsageRepository.count({
                where: {
                    discount_code_id: discountCode.id,
                    user_id
                }
            });
            if (userUsageCount >= discountCode.user_limit) {
                return { valid: false, message: '已达到使用次数限制' };
            }
            if (amount < discountCode.min_amount) {
                return { valid: false, message: `最小消费金额为¥${discountCode.min_amount}` };
            }
            let discount_amount = 0;
            if (discountCode.type === discount_code_entity_1.DiscountCodeType.PERCENTAGE) {
                discount_amount = (amount * discountCode.value) / 100;
            }
            else if (discountCode.type === discount_code_entity_1.DiscountCodeType.FIXED_AMOUNT) {
                discount_amount = discountCode.value;
            }
            if (discountCode.max_discount && discount_amount > discountCode.max_discount) {
                discount_amount = discountCode.max_discount;
            }
            discount_amount = Math.min(discount_amount, amount);
            const final_amount = amount - discount_amount;
            return {
                valid: true,
                discount_amount,
                final_amount,
            };
        }
        catch (error) {
            return { valid: false, message: '优惠码不存在' };
        }
    }
    async getStatistics() {
        const total = await this.discountCodeRepository.count();
        const active = await this.discountCodeRepository.count({
            where: { status: discount_code_entity_1.DiscountCodeStatus.ACTIVE }
        });
        const expired = await this.discountCodeRepository.count({
            where: { status: discount_code_entity_1.DiscountCodeStatus.EXPIRED }
        });
        const totalUsage = await this.discountCodeUsageRepository
            .createQueryBuilder('usage')
            .select('SUM(usage.discount_amount)', 'total_discount')
            .addSelect('COUNT(*)', 'total_uses')
            .getRawOne();
        return {
            total_codes: total,
            active_codes: active,
            expired_codes: expired,
            total_discount_amount: parseFloat(totalUsage.total_discount) || 0,
            total_uses: parseInt(totalUsage.total_uses) || 0,
        };
    }
    getChanges(before, after) {
        const changes = {};
        const keys = ['name', 'description', 'value', 'status', 'usage_limit'];
        for (const key of keys) {
            if (before[key] !== after[key]) {
                changes[key] = { from: before[key], to: after[key] };
            }
        }
        return changes;
    }
};
exports.DiscountCodesService = DiscountCodesService;
exports.DiscountCodesService = DiscountCodesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(discount_code_entity_1.DiscountCode)),
    __param(1, (0, typeorm_1.InjectRepository)(discount_code_usage_entity_1.DiscountCodeUsage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        financial_audit_service_1.FinancialAuditService])
], DiscountCodesService);
//# sourceMappingURL=discount-codes.service.js.map