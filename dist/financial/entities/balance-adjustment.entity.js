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
exports.BalanceAdjustment = exports.BalanceAdjustmentApprovalStatus = exports.BalanceAdjustmentReferenceType = exports.BalanceAdjustmentReason = exports.BalanceAdjustmentType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var BalanceAdjustmentType;
(function (BalanceAdjustmentType) {
    BalanceAdjustmentType["INCREASE"] = "increase";
    BalanceAdjustmentType["DECREASE"] = "decrease";
})(BalanceAdjustmentType || (exports.BalanceAdjustmentType = BalanceAdjustmentType = {}));
var BalanceAdjustmentReason;
(function (BalanceAdjustmentReason) {
    BalanceAdjustmentReason["ADMIN_ADJUSTMENT"] = "admin_adjustment";
    BalanceAdjustmentReason["REFUND"] = "refund";
    BalanceAdjustmentReason["COMPENSATION"] = "compensation";
    BalanceAdjustmentReason["PENALTY"] = "penalty";
    BalanceAdjustmentReason["SYSTEM_CORRECTION"] = "system_correction";
    BalanceAdjustmentReason["OTHER"] = "other";
})(BalanceAdjustmentReason || (exports.BalanceAdjustmentReason = BalanceAdjustmentReason = {}));
var BalanceAdjustmentReferenceType;
(function (BalanceAdjustmentReferenceType) {
    BalanceAdjustmentReferenceType["ORDER"] = "order";
    BalanceAdjustmentReferenceType["TICKET"] = "ticket";
    BalanceAdjustmentReferenceType["MANUAL"] = "manual";
    BalanceAdjustmentReferenceType["SYSTEM"] = "system";
})(BalanceAdjustmentReferenceType || (exports.BalanceAdjustmentReferenceType = BalanceAdjustmentReferenceType = {}));
var BalanceAdjustmentApprovalStatus;
(function (BalanceAdjustmentApprovalStatus) {
    BalanceAdjustmentApprovalStatus["PENDING"] = "pending";
    BalanceAdjustmentApprovalStatus["APPROVED"] = "approved";
    BalanceAdjustmentApprovalStatus["REJECTED"] = "rejected";
})(BalanceAdjustmentApprovalStatus || (exports.BalanceAdjustmentApprovalStatus = BalanceAdjustmentApprovalStatus = {}));
let BalanceAdjustment = class BalanceAdjustment {
    get is_pending() {
        return this.approval_status === BalanceAdjustmentApprovalStatus.PENDING;
    }
    get is_approved() {
        return this.approval_status === BalanceAdjustmentApprovalStatus.APPROVED;
    }
    get is_rejected() {
        return this.approval_status === BalanceAdjustmentApprovalStatus.REJECTED;
    }
    get adjustment_display() {
        const sign = this.type === BalanceAdjustmentType.INCREASE ? '+' : '-';
        return `${sign}¥${this.amount}`;
    }
    get reason_display() {
        const reasonMap = {
            [BalanceAdjustmentReason.ADMIN_ADJUSTMENT]: '管理员调整',
            [BalanceAdjustmentReason.REFUND]: '退款',
            [BalanceAdjustmentReason.COMPENSATION]: '补偿',
            [BalanceAdjustmentReason.PENALTY]: '扣款',
            [BalanceAdjustmentReason.SYSTEM_CORRECTION]: '系统纠正',
            [BalanceAdjustmentReason.OTHER]: '其他',
        };
        return reasonMap[this.reason] || this.reason;
    }
    get status_display() {
        const statusMap = {
            [BalanceAdjustmentApprovalStatus.PENDING]: '待审批',
            [BalanceAdjustmentApprovalStatus.APPROVED]: '已批准',
            [BalanceAdjustmentApprovalStatus.REJECTED]: '已拒绝',
        };
        return statusMap[this.approval_status] || this.approval_status;
    }
    get requires_approval() {
        return this.amount >= 1000;
    }
};
exports.BalanceAdjustment = BalanceAdjustment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BalanceAdjustmentType,
    }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "before_balance", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "after_balance", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BalanceAdjustmentReason,
    }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BalanceAdjustmentReferenceType,
        nullable: true,
    }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "reference_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "reference_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "operator_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BalanceAdjustmentApprovalStatus,
        default: BalanceAdjustmentApprovalStatus.PENDING,
    }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "approval_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], BalanceAdjustment.prototype, "approved_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], BalanceAdjustment.prototype, "approved_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], BalanceAdjustment.prototype, "approval_note", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], BalanceAdjustment.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], BalanceAdjustment.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], BalanceAdjustment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'operator_id' }),
    __metadata("design:type", user_entity_1.User)
], BalanceAdjustment.prototype, "operator", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'approved_by' }),
    __metadata("design:type", user_entity_1.User)
], BalanceAdjustment.prototype, "approver", void 0);
exports.BalanceAdjustment = BalanceAdjustment = __decorate([
    (0, typeorm_1.Entity)('balance_adjustments')
], BalanceAdjustment);
//# sourceMappingURL=balance-adjustment.entity.js.map