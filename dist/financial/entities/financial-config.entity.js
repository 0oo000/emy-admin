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
exports.FinancialConfig = exports.FinancialConfigCategory = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var FinancialConfigCategory;
(function (FinancialConfigCategory) {
    FinancialConfigCategory["DISCOUNT"] = "discount";
    FinancialConfigCategory["REDEMPTION"] = "redemption";
    FinancialConfigCategory["ADJUSTMENT"] = "adjustment";
    FinancialConfigCategory["SECURITY"] = "security";
    FinancialConfigCategory["NOTIFICATION"] = "notification";
})(FinancialConfigCategory || (exports.FinancialConfigCategory = FinancialConfigCategory = {}));
let FinancialConfig = class FinancialConfig {
    get category_display() {
        const categoryMap = {
            [FinancialConfigCategory.DISCOUNT]: '优惠码',
            [FinancialConfigCategory.REDEMPTION]: '兑换码',
            [FinancialConfigCategory.ADJUSTMENT]: '余额调整',
            [FinancialConfigCategory.SECURITY]: '安全设置',
            [FinancialConfigCategory.NOTIFICATION]: '通知设置',
        };
        return categoryMap[this.category] || this.category;
    }
    get formatted_value() {
        if (typeof this.config_value === 'object') {
            return JSON.stringify(this.config_value, null, 2);
        }
        return String(this.config_value);
    }
    get is_json_value() {
        return typeof this.config_value === 'object';
    }
    getValue() {
        return this.config_value;
    }
    getValueByPath(path) {
        const keys = path.split('.');
        let value = this.config_value;
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            }
            else {
                return undefined;
            }
        }
        return value;
    }
    setValue(value) {
        this.config_value = value;
    }
    setValueByPath(path, value) {
        const keys = path.split('.');
        let current = this.config_value;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!current[key] || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }
        current[keys[keys.length - 1]] = value;
    }
};
exports.FinancialConfig = FinancialConfig;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], FinancialConfig.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 100 }),
    __metadata("design:type", String)
], FinancialConfig.prototype, "config_key", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json' }),
    __metadata("design:type", Object)
], FinancialConfig.prototype, "config_value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], FinancialConfig.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FinancialConfigCategory,
    }),
    __metadata("design:type", String)
], FinancialConfig.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], FinancialConfig.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], FinancialConfig.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], FinancialConfig.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], FinancialConfig.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], FinancialConfig.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'created_by' }),
    __metadata("design:type", user_entity_1.User)
], FinancialConfig.prototype, "creator", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'updated_by' }),
    __metadata("design:type", user_entity_1.User)
], FinancialConfig.prototype, "updater", void 0);
exports.FinancialConfig = FinancialConfig = __decorate([
    (0, typeorm_1.Entity)('financial_configs')
], FinancialConfig);
//# sourceMappingURL=financial-config.entity.js.map