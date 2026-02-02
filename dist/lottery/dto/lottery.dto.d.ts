export declare enum LotteryType {
    INSTANT = "instant",
    SCHEDULED = "scheduled",
    PERIODIC = "periodic"
}
export declare enum LotteryStatus {
    DRAFT = "draft",
    ACTIVE = "active",
    PAUSED = "paused",
    COMPLETED = "completed",
    CANCELLED = "cancelled"
}
export declare enum PrizeType {
    EMBY_ACCOUNT = "emby_account",
    BALANCE = "balance",
    SUBSCRIPTION = "subscription",
    PHYSICAL = "physical",
    COUPON = "coupon"
}
export declare enum ParticipationMethod {
    FREE = "free",
    PAID = "paid",
    POINTS = "points",
    INVITATION = "invitation"
}
export declare class CreateLotteryDto {
    title: string;
    description: string;
    type: LotteryType;
    participation_method: ParticipationMethod;
    participation_cost: number;
    max_participants: number;
    start_time?: string;
    end_time?: string;
    duration_minutes?: number;
    auto_draw?: boolean;
    allow_multiple_entries?: boolean;
    max_entries_per_user?: number;
    eligible_user_levels?: string[];
    rules?: string;
    telegram_channel?: string;
    require_telegram_join?: boolean;
    prizes: CreatePrizeDto[];
}
export declare class CreatePrizeDto {
    name: string;
    description: string;
    type: PrizeType;
    value?: string;
    quantity: number;
    probability: number;
    image_url?: string;
    is_grand_prize?: boolean;
    display_order?: number;
}
export declare class UpdateLotteryDto {
    title?: string;
    description?: string;
    status?: LotteryStatus;
    participation_cost?: number;
    max_participants?: number;
    start_time?: string;
    end_time?: string;
    auto_draw?: boolean;
    rules?: string;
}
export declare class ParticipateDto {
    lottery_id: number;
    entries?: number;
    telegram_username?: string;
    referral_code?: string;
}
export declare class DrawLotteryDto {
    lottery_id: number;
    commit_hash?: string;
    reveal_secret?: string;
    force_draw?: boolean;
}
export declare class LotteryFilterDto {
    status?: LotteryStatus;
    type?: LotteryType;
    participation_method?: ParticipationMethod;
    search?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
}
export declare class ParticipantFilterDto {
    lottery_id: number;
    search?: string;
    page?: number;
    limit?: number;
}
export declare class WinnerFilterDto {
    lottery_id?: number;
    user_id?: number;
    prize_type?: PrizeType;
    is_claimed?: boolean;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
}
export declare class ClaimPrizeDto {
    winner_id: number;
    delivery_address?: string;
    contact_info?: string;
    notes?: string;
}
export declare class LotteryStatisticsDto {
    start_date?: string;
    end_date?: string;
    type?: LotteryType;
}
export declare class TelegramLotteryDto {
    chat_id: string;
    user_id: string;
    username: string;
    lottery_id: number;
    referral_code?: string;
}
//# sourceMappingURL=lottery.dto.d.ts.map