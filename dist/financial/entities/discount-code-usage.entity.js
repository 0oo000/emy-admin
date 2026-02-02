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
exports.DiscountCodeUsage = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const discount_code_entity_1 = require("./discount-code.entity");
let DiscountCodeUsage = class DiscountCodeUsage {
    get discount_percentage() {
        if (this.original_amount === 0)
            return 0;
        return (this.discount_amount / this.original_amount) * 100;
    }
    get savings() {
        return this.discount_amount;
    }
};
exports.DiscountCodeUsage = DiscountCodeUsage;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "discount_code_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "order_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "original_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "discount_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], DiscountCodeUsage.prototype, "final_amount", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], DiscountCodeUsage.prototype, "used_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => discount_code_entity_1.DiscountCode, discountCode => discountCode.usages),
    (0, typeorm_1.JoinColumn)({ name: 'discount_code_id' }),
    __metadata("design:type", discount_code_entity_1.DiscountCode)
], DiscountCodeUsage.prototype, "discount_code", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], DiscountCodeUsage.prototype, "user", void 0);
exports.DiscountCodeUsage = DiscountCodeUsage = __decorate([
    (0, typeorm_1.Entity)('discount_code_usage')
], DiscountCodeUsage);
//# sourceMappingURL=discount-code-usage.entity.js.map