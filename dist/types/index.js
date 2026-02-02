"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RechargeStatus = exports.TransactionType = exports.WalletStatus = exports.WalletRoleType = exports.CommissionStatus = exports.AgentStatus = exports.OrderStatus = exports.PlanStatus = exports.EmbyAccountStatus = exports.UserStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["AGENT"] = "agent";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "active";
    UserStatus["INACTIVE"] = "inactive";
    UserStatus["SUSPENDED"] = "suspended";
    UserStatus["BANNED"] = "banned";
    UserStatus["DELETED"] = "deleted";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
var EmbyAccountStatus;
(function (EmbyAccountStatus) {
    EmbyAccountStatus["ACTIVE"] = "active";
    EmbyAccountStatus["SUSPENDED"] = "suspended";
    EmbyAccountStatus["EXPIRED"] = "expired";
    EmbyAccountStatus["DELETED"] = "deleted";
})(EmbyAccountStatus || (exports.EmbyAccountStatus = EmbyAccountStatus = {}));
var PlanStatus;
(function (PlanStatus) {
    PlanStatus["ACTIVE"] = "active";
    PlanStatus["INACTIVE"] = "inactive";
    PlanStatus["ARCHIVED"] = "archived";
})(PlanStatus || (exports.PlanStatus = PlanStatus = {}));
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PENDING"] = "pending";
    OrderStatus["PAID"] = "paid";
    OrderStatus["EXPIRED"] = "expired";
    OrderStatus["CANCELLED"] = "cancelled";
    OrderStatus["REFUNDED"] = "refunded";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
var AgentStatus;
(function (AgentStatus) {
    AgentStatus["ACTIVE"] = "active";
    AgentStatus["INACTIVE"] = "inactive";
    AgentStatus["SUSPENDED"] = "suspended";
})(AgentStatus || (exports.AgentStatus = AgentStatus = {}));
var CommissionStatus;
(function (CommissionStatus) {
    CommissionStatus["PENDING"] = "pending";
    CommissionStatus["SETTLED"] = "settled";
})(CommissionStatus || (exports.CommissionStatus = CommissionStatus = {}));
var WalletRoleType;
(function (WalletRoleType) {
    WalletRoleType["USER"] = "user";
    WalletRoleType["AGENT"] = "agent";
})(WalletRoleType || (exports.WalletRoleType = WalletRoleType = {}));
var WalletStatus;
(function (WalletStatus) {
    WalletStatus["NORMAL"] = "normal";
    WalletStatus["FROZEN"] = "frozen";
})(WalletStatus || (exports.WalletStatus = WalletStatus = {}));
var TransactionType;
(function (TransactionType) {
    TransactionType["RECHARGE"] = "recharge";
    TransactionType["PURCHASE"] = "purchase";
    TransactionType["COMMISSION"] = "commission";
    TransactionType["REFUND"] = "refund";
    TransactionType["ADMIN_CREDIT"] = "admin_credit";
    TransactionType["ADMIN_DEBIT"] = "admin_debit";
    TransactionType["FREEZE"] = "freeze";
    TransactionType["UNFREEZE"] = "unfreeze";
    TransactionType["REVERSAL"] = "reversal";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
var RechargeStatus;
(function (RechargeStatus) {
    RechargeStatus["PENDING"] = "pending";
    RechargeStatus["SUCCESS"] = "success";
    RechargeStatus["FAILED"] = "failed";
    RechargeStatus["CLOSED"] = "closed";
})(RechargeStatus || (exports.RechargeStatus = RechargeStatus = {}));
//# sourceMappingURL=index.js.map