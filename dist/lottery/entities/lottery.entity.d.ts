export interface Lottery {
    id: number;
    title: string;
    description: string;
    type: 'instant' | 'scheduled' | 'periodic';
    status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
    participation_method: 'free' | 'paid' | 'points' | 'invitation';
    participation_cost: number;
    max_participants: number;
    current_participants: number;
    start_time?: Date;
    end_time?: Date;
    duration_minutes?: number;
    auto_draw: boolean;
    allow_multiple_entries: boolean;
    max_entries_per_user: number;
    eligible_user_levels?: string[];
    rules?: string;
    telegram_channel?: string;
    require_telegram_join: boolean;
    commit_hash?: string;
    reveal_secret?: string;
    drawn_at?: Date;
    created_by: number;
    created_at: Date;
    updated_at: Date;
}
export interface LotteryPrize {
    id: number;
    lottery_id: number;
    name: string;
    description: string;
    type: 'emby_account' | 'balance' | 'subscription' | 'physical' | 'coupon';
    value?: string;
    quantity: number;
    remaining_quantity: number;
    probability: number;
    image_url?: string;
    is_grand_prize: boolean;
    display_order: number;
    created_at: Date;
    updated_at: Date;
}
export interface LotteryParticipant {
    id: number;
    lottery_id: number;
    user_id: number;
    entries: number;
    telegram_username?: string;
    referral_code?: string;
    ip_address?: string;
    user_agent?: string;
    participated_at: Date;
    created_at: Date;
}
export interface LotteryWinner {
    id: number;
    lottery_id: number;
    user_id: number;
    prize_id: number;
    winning_number: number;
    is_claimed: boolean;
    claimed_at?: Date;
    delivery_address?: string;
    contact_info?: string;
    notes?: string;
    created_at: Date;
    updated_at: Date;
}
export interface LotteryDraw {
    id: number;
    lottery_id: number;
    commit_hash: string;
    reveal_secret: string;
    random_seed: string;
    draw_algorithm: string;
    draw_data: any;
    drawn_by: number;
    drawn_at: Date;
    is_verified: boolean;
    verification_data?: any;
    created_at: Date;
}
export interface LotteryTemplate {
    id: number;
    name: string;
    description: string;
    template_data: any;
    is_active: boolean;
    usage_count: number;
    created_by: number;
    created_at: Date;
    updated_at: Date;
}
export interface LotteryStatistics {
    total_lotteries: number;
    active_lotteries: number;
    completed_lotteries: number;
    total_participants: number;
    total_prizes_distributed: number;
    total_revenue: number;
    popular_prize_types: Array<{
        type: string;
        count: number;
        percentage: number;
    }>;
    participation_trends: Array<{
        date: string;
        participants: number;
        revenue: number;
    }>;
    user_engagement: {
        new_participants: number;
        returning_participants: number;
        average_entries_per_user: number;
    };
}
//# sourceMappingURL=lottery.entity.d.ts.map