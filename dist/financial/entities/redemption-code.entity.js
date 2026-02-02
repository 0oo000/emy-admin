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
exports.RedemptionCode = exports.RedemptionCodeStatus = exports.RedemptionCodeType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var RedemptionCodeType;
(function (RedemptionCodeType) {
    RedemptionCodeType["BALANCE"] = "balance";
    RedemptionCodeType["PLAN"] = "plan";
    RedemptionCodeType["DAYS"] = "days";
    RedemptionCodeType["CUSTOM"] = "custom";
})(RedemptionCodeType || (exports.RedemptionCodeType = RedemptionCodeType = {}));
var RedemptionCodeStatus;
(function (RedemptionCodeStatus) {
    RedemptionCodeStatus["UNUSED"] = "unused";
    RedemptionCodeStatus["USED"] = "used";
    RedemptionCodeStatus["EXPIRED"] = "expired";
    RedemptionCodeStatus["DISABLED"] = "disabled";
})(RedemptionCodeStatus || (exports.RedemptionCodeStatus = RedemptionCodeStatus = {}));
let RedemptionCode = class RedemptionCode {
    get is_expired() {
        if (!this.expires_at)
            return false;
        return new Date() > this.expires_at;
    }
    get is_available() {
        return this.status === RedemptionCodeStatus.UNUSED && !this.is_expired;
    }
    get display_value() {
        switch (this.type) {
            case RedemptionCodeType.BALANCE:
                return `¥${this.value}`;
            case RedemptionCodeType.DAYS:
                return `${this.value}天`;
            case RedemptionCodeType.PLAN:
                return '套餐';
            case RedemptionCodeType.CUSTOM:
                return '自定义';
            default:
                return '未知';
        }
    }
    get time_until_expiry() {
        if (!this.expires_at)
            return null;
        const now = new Date();
        const diff = this.expires_at.getTime() - now.getTime();
        if (diff <= 0)
            return '已过期';
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        if (days > 0)
            return `${days}天${hours}小时`;
        return `${hours}小时`;
    }
};
exports.RedemptionCode = RedemptionCode;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], RedemptionCode.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 50 }),
    __metadata("design:type", String)
], RedemptionCode.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50 }),
    __metadata("design:type", String)
], RedemptionCode.prototype, "batch_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: RedemptionCodeType,
        default: RedemptionCodeType.BALANCE,
    }),
    __metadata("design:type", String)
], RedemptionCode.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], RedemptionCode.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], RedemptionCode.prototype, "plan_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], RedemptionCode.prototype, "custom_config", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: RedemptionCodeStatus,
        default: RedemptionCodeStatus.UNUSED,
    }),
    __metadata("design:type", String)
], RedemptionCode.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], RedemptionCode.prototype, "used_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], RedemptionCode.prototype, "used_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], RedemptionCode.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RedemptionCode.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], RedemptionCode.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], RedemptionCode.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'used_by' }),
    __metadata("design:type", user_entity_1.User)
], RedemptionCode.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'created_by' }),
    __metadata("design:type", user_entity_1.User)
], RedemptionCode.prototype, "creator", void 0);
exports.RedemptionCode = RedemptionCode = __decorate([
    (0, typeorm_1.Entity)('redemption_codes')
], RedemptionCode);
//# sourceMappingURL=redemption-code.entity.js.map