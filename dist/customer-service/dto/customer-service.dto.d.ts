export declare enum CustomerServiceType {
    TELEGRAM = "telegram",
    WECHAT = "wechat",
    QQ = "qq",
    EMAIL = "email",
    PHONE = "phone",
    CUSTOM_LINK = "custom_link",
    LIVE_CHAT = "live_chat"
}
export declare class CreateCustomerServiceDto {
    name: string;
    type: CustomerServiceType;
    icon?: string;
    label: string;
    value: string;
    description?: string;
    is_enabled?: boolean;
    display_order?: number;
    config_data?: any;
}
export declare class UpdateCustomerServiceDto {
    name?: string;
    type?: CustomerServiceType;
    icon?: string;
    label?: string;
    value?: string;
    description?: string;
    is_enabled?: boolean;
    display_order?: number;
    config_data?: any;
}
export declare class CustomerServiceResponseDto {
    id: number;
    name: string;
    type: CustomerServiceType;
    icon: string;
    label: string;
    value: string;
    description?: string;
    is_enabled: boolean;
    display_order: number;
    config_data?: any;
    is_online?: boolean;
    status_message?: string;
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=customer-service.dto.d.ts.map