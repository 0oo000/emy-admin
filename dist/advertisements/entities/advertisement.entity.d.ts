export interface Advertisement {
    id: number;
    title: string;
    description: string;
    type: 'banner' | 'popup' | 'sidebar' | 'inline' | 'video' | 'native';
    status: 'draft' | 'active' | 'paused' | 'expired' | 'rejected';
    position: 'header' | 'footer' | 'sidebar_left' | 'sidebar_right' | 'content_top' | 'content_bottom' | 'content_middle' | 'popup_center' | 'floating';
    content?: string;
    image_url?: string;
    video_url?: string;
    target_url?: string;
    width?: number;
    height?: number;
    start_date?: Date;
    end_date?: Date;
    priority: number;
    weight: number;
    target_type: 'all_users' | 'registered_users' | 'vip_users' | 'new_users' | 'custom';
    target_user_levels?: string[];
    target_pages?: string[];
    max_impressions?: number;
    max_clicks?: number;
    daily_budget?: number;
    current_impressions: number;
    current_clicks: number;
    total_spent: number;
    is_responsive: boolean;
    show_close_button: boolean;
    auto_close_seconds?: number;
    custom_css?: string;
    custom_js?: string;
    tags?: string[];
    created_by: number;
    created_at: Date;
    updated_at: Date;
}
export interface AdImpression {
    id: number;
    ad_id: number;
    user_id?: number;
    page_url: string;
    referrer?: string;
    user_agent?: string;
    ip_address?: string;
    session_id?: string;
    country?: string;
    city?: string;
    device_type?: string;
    browser?: string;
    os?: string;
    created_at: Date;
}
export interface AdClick {
    id: number;
    ad_id: number;
    impression_id?: number;
    user_id?: number;
    page_url: string;
    referrer?: string;
    user_agent?: string;
    ip_address?: string;
    session_id?: string;
    country?: string;
    city?: string;
    device_type?: string;
    browser?: string;
    os?: string;
    created_at: Date;
}
export interface AdStatistics {
    ad_id: number;
    ad_title: string;
    ad_type: string;
    ad_position: string;
    total_impressions: number;
    total_clicks: number;
    click_through_rate: number;
    total_spent: number;
    cost_per_click: number;
    cost_per_impression: number;
    conversion_rate: number;
    daily_stats: Array<{
        date: string;
        impressions: number;
        clicks: number;
        spent: number;
    }>;
    top_pages: Array<{
        page_url: string;
        impressions: number;
        clicks: number;
    }>;
    device_breakdown: Array<{
        device_type: string;
        impressions: number;
        clicks: number;
        percentage: number;
    }>;
    geographic_breakdown: Array<{
        country: string;
        impressions: number;
        clicks: number;
        percentage: number;
    }>;
}
export interface AdPlacement {
    id: number;
    position: string;
    page_pattern: string;
    target_type: string;
    target_conditions: any;
    max_ads: number;
    rotation_type: 'random' | 'weighted' | 'sequential';
    refresh_interval?: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface AdCampaign {
    id: number;
    name: string;
    description: string;
    status: 'draft' | 'active' | 'paused' | 'completed';
    start_date: Date;
    end_date?: Date;
    total_budget: number;
    daily_budget: number;
    spent_budget: number;
    target_impressions?: number;
    target_clicks?: number;
    created_by: number;
    created_at: Date;
    updated_at: Date;
}
export interface AdTemplate {
    id: number;
    name: string;
    description: string;
    type: string;
    template_html: string;
    template_css: string;
    template_js?: string;
    variables: any;
    preview_image?: string;
    is_active: boolean;
    usage_count: number;
    created_by: number;
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=advertisement.entity.d.ts.map