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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialAuditLog = exports.FinancialAuditOperationType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var FinancialAuditOperationType;
(function (FinancialAuditOperationType) {
    FinancialAuditOperationType["BALANCE_ADJUSTMENT"] = "balance_adjustment";
    FinancialAuditOperationType["DISCOUNT_CODE_CREATE"] = "discount_code_create";
    FinancialAuditOperationType["DISCOUNT_CODE_USE"] = "discount_code_use";
    FinancialAuditOperationType["REDEMPTION_CODE_CREATE"] = "redemption_code_create";
    FinancialAuditOperationType["REDEMPTION_CODE_USE"] = "redemption_code_use";
    FinancialAuditOperationType["REFUND"] = "refund";
    FinancialAuditOperationType["PAYMENT"] = "payment";
})(FinancialAuditOperationType || (exports.FinancialAuditOperationType = FinancialAuditOperationType = {}));
let FinancialAuditLog = class FinancialAuditLog {
    get operation_display() {
        const operationMap = {
            [FinancialAuditOperationType.BALANCE_ADJUSTMENT]: '余额调整',
            [FinancialAuditOperationType.DISCOUNT_CODE_CREATE]: '创建优惠码',
            [FinancialAuditOperationType.DISCOUNT_CODE_USE]: '使用优惠码',
            [FinancialAuditOperationType.REDEMPTION_CODE_CREATE]: '创建兑换码',
            [FinancialAuditOperationType.REDEMPTION_CODE_USE]: '使用兑换码',
            [FinancialAuditOperationType.REFUND]: '退款',
            [FinancialAuditOperationType.PAYMENT]: '支付',
        };
        return operationMap[this.operation_type] || this.operation_type;
    }
    get has_changes() {
        return this.changes && Object.keys(this.changes).length > 0;
    }
    get formatted_changes() {
        if (!this.has_changes)
            return '无变更';
        const changes = [];
        for (const [key, value] of Object.entries(this.changes)) {
            if (typeof value === 'object' && value !== null && 'from' in value && 'to' in value) {
                changes.push(`${key}: ${value.from} → ${value.to}`);
            }
            else {
                changes.push(`${key}: ${value}`);
            }
        }
        return changes.join(', ');
    }
    get risk_level() {
        if (this.operation_type === FinancialAuditOperationType.BALANCE_ADJUSTMENT) {
            const amount = this.after_data?.amount || 0;
            if (amount >= 10000)
                return 'high';
            if (amount >= 1000)
                return 'medium';
        }
        if ([
            FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
            FinancialAuditOperationType.REDEMPTION_CODE_CREATE
        ].includes(this.operation_type)) {
            return 'medium';
        }
        return 'low';
    }
};
exports.FinancialAuditLog = FinancialAuditLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], FinancialAuditLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FinancialAuditOperationType,
    }),
    __metadata("design:type", String)
], FinancialAuditLog.prototype, "operation_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50 }),
    __metadata("design:type", String)
], FinancialAuditLog.prototype, "entity_type", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], FinancialAuditLog.prototype, "entity_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], FinancialAuditLog.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], FinancialAuditLog.prototype, "operator_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], FinancialAuditLog.prototype, "before_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], FinancialAuditLog.prototype, "after_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], FinancialAuditLog.prototype, "changes", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 45, nullable: true }),
    __metadata("design:type", String)
], FinancialAuditLog.prototype, "ip_address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], FinancialAuditLog.prototype, "user_agent", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], FinancialAuditLog.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], FinancialAuditLog.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'operator_id' }),
    __metadata("design:type", user_entity_1.User)
], FinancialAuditLog.prototype, "operator", void 0);
exports.FinancialAuditLog = FinancialAuditLog = __decorate([
    (0, typeorm_1.Entity)('financial_audit_logs')
], FinancialAuditLog);
//# sourceMappingURL=financial-audit-log.entity.js.map