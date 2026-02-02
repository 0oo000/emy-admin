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
exports.DiscountCode = exports.DiscountCodeStatus = exports.DiscountCodeType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const discount_code_usage_entity_1 = require("./discount-code-usage.entity");
var DiscountCodeType;
(function (DiscountCodeType) {
    DiscountCodeType["PERCENTAGE"] = "percentage";
    DiscountCodeType["FIXED_AMOUNT"] = "fixed_amount";
    DiscountCodeType["FREE_TRIAL"] = "free_trial";
})(DiscountCodeType || (exports.DiscountCodeType = DiscountCodeType = {}));
var DiscountCodeStatus;
(function (DiscountCodeStatus) {
    DiscountCodeStatus["ACTIVE"] = "active";
    DiscountCodeStatus["INACTIVE"] = "inactive";
    DiscountCodeStatus["EXPIRED"] = "expired";
})(DiscountCodeStatus || (exports.DiscountCodeStatus = DiscountCodeStatus = {}));
let DiscountCode = class DiscountCode {
    get is_expired() {
        return new Date() > this.end_date;
    }
    get is_active() {
        const now = new Date();
        return this.status === DiscountCodeStatus.ACTIVE &&
            now >= this.start_date &&
            now <= this.end_date &&
            (this.usage_limit === null || this.used_count < this.usage_limit);
    }
    get remaining_uses() {
        if (this.usage_limit === null)
            return null;
        return Math.max(0, this.usage_limit - this.used_count);
    }
};
exports.DiscountCode = DiscountCode;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], DiscountCode.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 50 }),
    __metadata("design:type", String)
], DiscountCode.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], DiscountCode.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], DiscountCode.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: DiscountCodeType,
        default: DiscountCodeType.PERCENTAGE,
    }),
    __metadata("design:type", String)
], DiscountCode.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "min_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "max_discount", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "usage_limit", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "used_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 1 }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "user_limit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'datetime' }),
    __metadata("design:type", Date)
], DiscountCode.prototype, "start_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'datetime' }),
    __metadata("design:type", Date)
], DiscountCode.prototype, "end_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Array)
], DiscountCode.prototype, "applicable_plans", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Array)
], DiscountCode.prototype, "applicable_user_levels", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: DiscountCodeStatus,
        default: DiscountCodeStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], DiscountCode.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], DiscountCode.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], DiscountCode.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], DiscountCode.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'created_by' }),
    __metadata("design:type", user_entity_1.User)
], DiscountCode.prototype, "creator", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => discount_code_usage_entity_1.DiscountCodeUsage, usage => usage.discount_code),
    __metadata("design:type", Array)
], DiscountCode.prototype, "usages", void 0);
exports.DiscountCode = DiscountCode = __decorate([
    (0, typeorm_1.Entity)('discount_codes')
], DiscountCode);
//# sourceMappingURL=discount-code.entity.js.map