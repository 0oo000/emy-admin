export interface User {
    id: string;
    email: string;
    username?: string;
    password_hash?: string;
    password?: string;
    role: UserRole;
    status: UserStatus;
    tg_id?: string;
    tg_username?: string;
    last_login?: Date;
    created_at: Date;
    updated_at: Date;
}
export interface CreateUserData {
    email: string;
    password: string;
    username?: string;
    role?: UserRole;
}
export interface UpdateUserData {
    email?: string;
    username?: string;
    password?: string;
    role?: UserRole;
    status?: UserStatus;
}
export declare enum UserRole {
    USER = "user",
    AGENT = "agent",
    ADMIN = "admin"
}
export declare enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    SUSPENDED = "suspended",
    BANNED = "banned",
    DELETED = "deleted"
}
export declare enum EmbyAccountStatus {
    ACTIVE = "active",
    SUSPENDED = "suspended",
    EXPIRED = "expired",
    DELETED = "deleted"
}
export interface EmbyAccount {
    id: number;
    username: string;
    display_name: string;
    owner_user_id: number;
    plan_id: number;
    status: EmbyAccountStatus;
    expires_at: Date;
    cluster_id: number;
    notes?: string;
    created_at: Date;
    updated_at: Date;
}
export interface CreateEmbyAccountData {
    username: string;
    display_name: string;
    owner_user_id: number;
    plan_id: number;
    expires_at: Date;
    cluster_id?: number;
    notes?: string;
}
export interface UpdateEmbyAccountData {
    username?: string;
    display_name?: string;
    status?: EmbyAccountStatus;
    expires_at?: Date;
    cluster_id?: number;
    notes?: string;
}
export interface Plan {
    id: number;
    name: string;
    description?: string;
    price: number;
    duration_days: number;
    max_devices: number;
    features: string[];
    status: PlanStatus;
    created_at: Date;
    updated_at: Date;
}
export declare enum PlanStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    ARCHIVED = "archived"
}
export interface Order {
    id: number;
    user_id: number;
    plan_id: number;
    amount: number;
    status: OrderStatus;
    payment_method?: string;
    payment_id?: string;
    expires_at: Date;
    created_at: Date;
    updated_at: Date;
}
export declare enum OrderStatus {
    PENDING = "pending",
    PAID = "paid",
    EXPIRED = "expired",
    CANCELLED = "cancelled",
    REFUNDED = "refunded"
}
export interface AgentProfile {
    id: number;
    user_id: number;
    level: number;
    parent_agent_id?: number;
    commission_rate: number;
    status: AgentStatus;
    created_at: Date;
    updated_at: Date;
}
export declare enum AgentStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    SUSPENDED = "suspended"
}
export interface AgentCommission {
    id: number;
    agent_id: number;
    source_user_id: number;
    order_id: number;
    amount: number;
    rate: number;
    credited_amount: number;
    status: CommissionStatus;
    created_at: Date;
}
export declare enum CommissionStatus {
    PENDING = "pending",
    SETTLED = "settled"
}
export interface AgentInvitation {
    id: number;
    agent_id: number;
    invite_code: string;
    invite_link: string;
    used_count: number;
    created_at: Date;
}
export interface WalletAccount {
    id: number;
    user_id: number;
    role_type: WalletRoleType;
    balance: number;
    frozen_balance: number;
    currency: string;
    status: WalletStatus;
    created_at: Date;
    updated_at: Date;
}
export declare enum WalletRoleType {
    USER = "user",
    AGENT = "agent"
}
export declare enum WalletStatus {
    NORMAL = "normal",
    FROZEN = "frozen"
}
export interface WalletTransaction {
    id: number;
    wallet_account_id: number;
    type: TransactionType;
    amount: number;
    balance_before: number;
    balance_after: number;
    reference_id?: string;
    reference_type?: string;
    description?: string;
    created_at: Date;
}
export declare enum TransactionType {
    RECHARGE = "recharge",
    PURCHASE = "purchase",
    COMMISSION = "commission",
    REFUND = "refund",
    ADMIN_CREDIT = "admin_credit",
    ADMIN_DEBIT = "admin_debit",
    FREEZE = "freeze",
    UNFREEZE = "unfreeze",
    REVERSAL = "reversal"
}
export interface RechargeOrder {
    id: number;
    user_id: number;
    amount_expected: number;
    amount_paid?: number;
    channel: string;
    channel_trade_no: string;
    status: RechargeStatus;
    expire_at: Date;
    paid_at?: Date;
    meta?: any;
    created_at: Date;
    updated_at: Date;
}
export declare enum RechargeStatus {
    PENDING = "pending",
    SUCCESS = "success",
    FAILED = "failed",
    CLOSED = "closed"
}
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
    };
    timestamp: string;
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface JwtPayload {
    userId: number;
    email: string;
    role: UserRole;
    iat: number;
    exp: number;
}
//# sourceMappingURL=index.d.ts.map