import { Repository } from 'typeorm';
import { FinancialConfig, FinancialConfigCategory } from '../entities/financial-config.entity';
export interface CreateFinancialConfigDto {
    config_key: string;
    config_value: any;
    description?: string;
    category: FinancialConfigCategory;
    created_by: number;
}
export interface UpdateFinancialConfigDto {
    config_value?: any;
    description?: string;
    is_active?: boolean;
    updated_by: number;
}
export declare class FinancialConfigService {
    private configRepository;
    constructor(configRepository: Repository<FinancialConfig>);
    create(createDto: CreateFinancialConfigDto): Promise<FinancialConfig>;
    findAll(category?: FinancialConfigCategory): Promise<FinancialConfig[]>;
    findByKey(config_key: string): Promise<FinancialConfig>;
    findByCategory(category: FinancialConfigCategory): Promise<FinancialConfig[]>;
    update(config_key: string, updateDto: UpdateFinancialConfigDto): Promise<FinancialConfig>;
    delete(config_key: string): Promise<void>;
    getValue<T = any>(config_key: string, defaultValue?: T): Promise<T>;
    getValueByPath<T = any>(config_key: string, path: string, defaultValue?: T): Promise<T>;
    setValue(config_key: string, value: any, updated_by: number): Promise<FinancialConfig>;
    setValueByPath(config_key: string, path: string, value: any, updated_by: number): Promise<FinancialConfig>;
    getDiscountCodeSettings(): Promise<any>;
    getRedemptionCodeSettings(): Promise<any>;
    getBalanceAdjustmentLimits(): Promise<any>;
    getSecuritySettings(): Promise<any>;
    getNotificationSettings(): Promise<any>;
    updateMultiple(updates: Array<{
        config_key: string;
        config_value: any;
    }>, updated_by: number): Promise<FinancialConfig[]>;
    resetToDefault(config_key: string, updated_by: number): Promise<FinancialConfig>;
    validateConfig(config_key: string, config_value: any): Promise<{
        valid: boolean;
        message?: string;
    }>;
    getConfigHistory(config_key: string): Promise<any[]>;
    exportConfigs(category?: FinancialConfigCategory): Promise<any>;
    importConfigs(configData: any, imported_by: number): Promise<FinancialConfig[]>;
}
//# sourceMappingURL=financial-config.service.d.ts.map