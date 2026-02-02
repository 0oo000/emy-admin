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
exports.RedemptionCodeBatch = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const redemption_code_entity_1 = require("./redemption-code.entity");
let RedemptionCodeBatch = class RedemptionCodeBatch {
    get remaining_count() {
        return Math.max(0, this.total_count - this.used_count);
    }
    get usage_percentage() {
        if (this.total_count === 0)
            return 0;
        return (this.used_count / this.total_count) * 100;
    }
    get is_expired() {
        if (!this.expires_at)
            return false;
        return new Date() > this.expires_at;
    }
    get is_fully_used() {
        return this.used_count >= this.total_count;
    }
    get status() {
        if (this.is_expired)
            return 'expired';
        if (this.is_fully_used)
            return 'completed';
        if (this.used_count > 0)
            return 'in_progress';
        return 'unused';
    }
    get display_value() {
        switch (this.type) {
            case redemption_code_entity_1.RedemptionCodeType.BALANCE:
                return `¥${this.value}`;
            case redemption_code_entity_1.RedemptionCodeType.DAYS:
                return `${this.value}天`;
            case redemption_code_entity_1.RedemptionCodeType.PLAN:
                return '套餐';
            case redemption_code_entity_1.RedemptionCodeType.CUSTOM:
                return '自定义';
            default:
                return '未知';
        }
    }
};
exports.RedemptionCodeBatch = RedemptionCodeBatch;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 50 }),
    __metadata("design:type", String)
], RedemptionCodeBatch.prototype, "batch_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], RedemptionCodeBatch.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], RedemptionCodeBatch.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: redemption_code_entity_1.RedemptionCodeType,
        default: redemption_code_entity_1.RedemptionCodeType.BALANCE,
    }),
    __metadata("design:type", String)
], RedemptionCodeBatch.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "plan_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], RedemptionCodeBatch.prototype, "custom_config", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "total_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "used_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], RedemptionCodeBatch.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RedemptionCodeBatch.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], RedemptionCodeBatch.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], RedemptionCodeBatch.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'created_by' }),
    __metadata("design:type", user_entity_1.User)
], RedemptionCodeBatch.prototype, "creator", void 0);
exports.RedemptionCodeBatch = RedemptionCodeBatch = __decorate([
    (0, typeorm_1.Entity)('redemption_code_batches')
], RedemptionCodeBatch);
//# sourceMappingURL=redemption-code-batch.entity.js.map