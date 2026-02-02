export declare enum AdType {
    BANNER = "banner",
    POPUP = "popup",
    SIDEBAR = "sidebar",
    INLINE = "inline",
    VIDEO = "video",
    NATIVE = "native"
}
export declare enum AdStatus {
    DRAFT = "draft",
    ACTIVE = "active",
    PAUSED = "paused",
    EXPIRED = "expired",
    REJECTED = "rejected"
}
export declare enum AdPosition {
    HEADER = "header",
    FOOTER = "footer",
    SIDEBAR_LEFT = "sidebar_left",
    SIDEBAR_RIGHT = "sidebar_right",
    CONTENT_TOP = "content_top",
    CONTENT_BOTTOM = "content_bottom",
    CONTENT_MIDDLE = "content_middle",
    POPUP_CENTER = "popup_center",
    FLOATING = "floating"
}
export declare enum TargetType {
    ALL_USERS = "all_users",
    REGISTERED_USERS = "registered_users",
    VIP_USERS = "vip_users",
    NEW_USERS = "new_users",
    CUSTOM = "custom"
}
export declare class CreateAdvertisementDto {
    title: string;
    description: string;
    type: AdType;
    position: AdPosition;
    content?: string;
    image_url?: string;
    video_url?: string;
    target_url?: string;
    width?: number;
    height?: number;
    start_date?: string;
    end_date?: string;
    priority?: number;
    weight?: number;
    target_type?: TargetType;
    target_user_levels?: string[];
    target_pages?: string[];
    max_impressions?: number;
    max_clicks?: number;
    daily_budget?: number;
    is_responsive?: boolean;
    show_close_button?: boolean;
    auto_close_seconds?: number;
    custom_css?: string;
    custom_js?: string;
    tags?: string[];
}
export declare class UpdateAdvertisementDto {
    title?: string;
    description?: string;
    status?: AdStatus;
    position?: AdPosition;
    content?: string;
    image_url?: string;
    video_url?: string;
    target_url?: string;
    width?: number;
    height?: number;
    start_date?: string;
    end_date?: string;
    priority?: number;
    weight?: number;
    target_type?: TargetType;
    target_user_levels?: string[];
    target_pages?: string[];
    max_impressions?: number;
    max_clicks?: number;
    daily_budget?: number;
    is_responsive?: boolean;
    show_close_button?: boolean;
    auto_close_seconds?: number;
    custom_css?: string;
    custom_js?: string;
    tags?: string[];
}
export declare class AdFilterDto {
    status?: AdStatus;
    type?: AdType;
    position?: AdPosition;
    target_type?: TargetType;
    search?: string;
    start_date?: string;
    end_date?: string;
    tags?: string[];
    page?: number;
    limit?: number;
}
export declare class AdImpressionDto {
    ad_id: number;
    user_id?: string;
    page_url: string;
    referrer?: string;
    user_agent?: string;
    ip_address?: string;
    session_id?: string;
}
export declare class AdClickDto {
    ad_id: number;
    impression_id?: number;
    user_id?: string;
    page_url: string;
    referrer?: string;
    user_agent?: string;
    ip_address?: string;
    session_id?: string;
}
export declare class AdStatisticsDto {
    ad_id?: number;
    start_date?: string;
    end_date?: string;
    type?: AdType;
    position?: AdPosition;
    group_by?: 'day' | 'week' | 'month' | 'hour';
}
export declare class AdPlacementDto {
    position: AdPosition;
    page_url: string;
    user_id?: string;
    user_type?: TargetType;
    user_level?: string;
    limit?: number;
}
export declare class BulkAdActionDto {
    ad_ids: number[];
    action: 'activate' | 'pause' | 'delete' | 'archive';
    reason?: string;
}
//# sourceMappingURL=advertisement.dto.d.ts.map