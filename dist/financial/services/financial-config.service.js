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
exports.FinancialConfigService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const financial_config_entity_1 = require("../entities/financial-config.entity");
let FinancialConfigService = class FinancialConfigService {
    constructor(configRepository) {
        this.configRepository = configRepository;
    }
    async create(createDto) {
        const existingConfig = await this.configRepository.findOne({
            where: { config_key: createDto.config_key }
        });
        if (existingConfig) {
            throw new common_1.BadRequestException('配置键已存在');
        }
        const config = this.configRepository.create(createDto);
        return this.configRepository.save(config);
    }
    async findAll(category) {
        const where = category ? { category } : {};
        return this.configRepository.find({
            where,
            relations: ['creator', 'updater'],
            order: { category: 'ASC', config_key: 'ASC' }
        });
    }
    async findByKey(config_key) {
        const config = await this.configRepository.findOne({
            where: { config_key },
            relations: ['creator', 'updater']
        });
        if (!config) {
            throw new common_1.NotFoundException('配置不存在');
        }
        return config;
    }
    async findByCategory(category) {
        return this.configRepository.find({
            where: { category, is_active: true },
            relations: ['creator', 'updater'],
            order: { config_key: 'ASC' }
        });
    }
    async update(config_key, updateDto) {
        const config = await this.findByKey(config_key);
        Object.assign(config, updateDto);
        return this.configRepository.save(config);
    }
    async delete(config_key) {
        const config = await this.findByKey(config_key);
        await this.configRepository.remove(config);
    }
    async getValue(config_key, defaultValue) {
        try {
            const config = await this.findByKey(config_key);
            return config.is_active ? config.config_value : defaultValue;
        }
        catch (error) {
            return defaultValue;
        }
    }
    async getValueByPath(config_key, path, defaultValue) {
        try {
            const config = await this.findByKey(config_key);
            if (!config.is_active)
                return defaultValue;
            return config.getValueByPath(path) ?? defaultValue;
        }
        catch (error) {
            return defaultValue;
        }
    }
    async setValue(config_key, value, updated_by) {
        return this.update(config_key, { config_value: value, updated_by });
    }
    async setValueByPath(config_key, path, value, updated_by) {
        const config = await this.findByKey(config_key);
        config.setValueByPath(path, value);
        return this.update(config_key, { config_value: config.config_value, updated_by });
    }
    async getDiscountCodeSettings() {
        const length = await this.getValue('discount_code_length', { min: 6, max: 20 });
        const format = await this.getValue('discount_code_format', {
            allow_letters: true,
            allow_numbers: true,
            allow_special: false
        });
        return { length, format };
    }
    async getRedemptionCodeSettings() {
        const length = await this.getValue('redemption_code_length', { min: 8, max: 16 });
        const format = await this.getValue('redemption_code_format', {
            prefix: 'RC',
            allow_letters: true,
            allow_numbers: true
        });
        return { length, format };
    }
    async getBalanceAdjustmentLimits() {
        return this.getValue('balance_adjustment_limits', {
            max_amount: 10000,
            require_approval_above: 1000
        });
    }
    async getSecuritySettings() {
        return this.getValue('security_settings', {
            require_2fa_for_large_adjustments: true,
            log_all_operations: true
        });
    }
    async getNotificationSettings() {
        return this.getValue('notification_settings', {
            notify_on_discount_use: true,
            notify_on_large_adjustment: true
        });
    }
    async updateMultiple(updates, updated_by) {
        const results = [];
        for (const update of updates) {
            const config = await this.update(update.config_key, {
                config_value: update.config_value,
                updated_by
            });
            results.push(config);
        }
        return results;
    }
    async resetToDefault(config_key, updated_by) {
        const defaultConfigs = {
            'discount_code_length': { min: 6, max: 20 },
            'discount_code_format': { allow_letters: true, allow_numbers: true, allow_special: false },
            'redemption_code_length': { min: 8, max: 16 },
            'redemption_code_format': { prefix: 'RC', allow_letters: true, allow_numbers: true },
            'balance_adjustment_limits': { max_amount: 10000, require_approval_above: 1000 },
            'security_settings': { require_2fa_for_large_adjustments: true, log_all_operations: true },
            'notification_settings': { notify_on_discount_use: true, notify_on_large_adjustment: true },
        };
        const defaultValue = defaultConfigs[config_key];
        if (!defaultValue) {
            throw new common_1.BadRequestException('没有找到该配置的默认值');
        }
        return this.update(config_key, { config_value: defaultValue, updated_by });
    }
    async validateConfig(config_key, config_value) {
        switch (config_key) {
            case 'discount_code_length':
                if (!config_value.min || !config_value.max || config_value.min >= config_value.max) {
                    return { valid: false, message: '长度配置无效：最小值必须小于最大值' };
                }
                break;
            case 'redemption_code_length':
                if (!config_value.min || !config_value.max || config_value.min >= config_value.max) {
                    return { valid: false, message: '长度配置无效：最小值必须小于最大值' };
                }
                break;
            case 'balance_adjustment_limits':
                if (!config_value.max_amount || config_value.max_amount <= 0) {
                    return { valid: false, message: '最大调整金额必须大于0' };
                }
                if (config_value.require_approval_above && config_value.require_approval_above > config_value.max_amount) {
                    return { valid: false, message: '审批阈值不能超过最大调整金额' };
                }
                break;
        }
        return { valid: true };
    }
    async getConfigHistory(config_key) {
        return [];
    }
    async exportConfigs(category) {
        const configs = await this.findAll(category);
        return configs.reduce((acc, config) => {
            acc[config.config_key] = {
                value: config.config_value,
                description: config.description,
                category: config.category,
                is_active: config.is_active,
                updated_at: config.updated_at,
            };
            return acc;
        }, {});
    }
    async importConfigs(configData, imported_by) {
        const results = [];
        for (const [config_key, data] of Object.entries(configData)) {
            try {
                const existingConfig = await this.configRepository.findOne({
                    where: { config_key }
                });
                if (existingConfig) {
                    const updated = await this.update(config_key, {
                        config_value: data.value,
                        description: data.description,
                        is_active: data.is_active,
                        updated_by: imported_by,
                    });
                    results.push(updated);
                }
                else {
                    const created = await this.create({
                        config_key,
                        config_value: data.value,
                        description: data.description,
                        category: data.category,
                        created_by: imported_by,
                    });
                    results.push(created);
                }
            }
            catch (error) {
                console.error(`导入配置 ${config_key} 失败:`, error);
            }
        }
        return results;
    }
};
exports.FinancialConfigService = FinancialConfigService;
exports.FinancialConfigService = FinancialConfigService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(financial_config_entity_1.FinancialConfig)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FinancialConfigService);
//# sourceMappingURL=financial-config.service.js.map