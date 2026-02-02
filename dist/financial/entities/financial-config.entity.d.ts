import { User } from '../../users/entities/user.entity';
export declare enum FinancialConfigCategory {
    DISCOUNT = "discount",
    REDEMPTION = "redemption",
    ADJUSTMENT = "adjustment",
    SECURITY = "security",
    NOTIFICATION = "notification"
}
export declare class FinancialConfig {
    id: number;
    config_key: string;
    config_value: any;
    description: string;
    category: FinancialConfigCategory;
    is_active: boolean;
    created_by: number;
    updated_by: number;
    created_at: Date;
    updated_at: Date;
    creator: User;
    updater: User;
    get category_display(): string;
    get formatted_value(): string;
    get is_json_value(): boolean;
    getValue<T = any>(): T;
    getValueByPath(path: string): any;
    setValue(value: any): void;
    setValueByPath(path: string, value: any): void;
}
//# sourceMappingURL=financial-config.entity.d.ts.map