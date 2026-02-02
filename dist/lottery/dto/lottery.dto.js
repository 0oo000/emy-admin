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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramLotteryDto = exports.LotteryStatisticsDto = exports.ClaimPrizeDto = exports.WinnerFilterDto = exports.ParticipantFilterDto = exports.LotteryFilterDto = exports.DrawLotteryDto = exports.ParticipateDto = exports.UpdateLotteryDto = exports.CreatePrizeDto = exports.CreateLotteryDto = exports.ParticipationMethod = exports.PrizeType = exports.LotteryStatus = exports.LotteryType = void 0;
const class_validator_1 = require("class-validator");
var LotteryType;
(function (LotteryType) {
    LotteryType["INSTANT"] = "instant";
    LotteryType["SCHEDULED"] = "scheduled";
    LotteryType["PERIODIC"] = "periodic";
})(LotteryType || (exports.LotteryType = LotteryType = {}));
var LotteryStatus;
(function (LotteryStatus) {
    LotteryStatus["DRAFT"] = "draft";
    LotteryStatus["ACTIVE"] = "active";
    LotteryStatus["PAUSED"] = "paused";
    LotteryStatus["COMPLETED"] = "completed";
    LotteryStatus["CANCELLED"] = "cancelled";
})(LotteryStatus || (exports.LotteryStatus = LotteryStatus = {}));
var PrizeType;
(function (PrizeType) {
    PrizeType["EMBY_ACCOUNT"] = "emby_account";
    PrizeType["BALANCE"] = "balance";
    PrizeType["SUBSCRIPTION"] = "subscription";
    PrizeType["PHYSICAL"] = "physical";
    PrizeType["COUPON"] = "coupon";
})(PrizeType || (exports.PrizeType = PrizeType = {}));
var ParticipationMethod;
(function (ParticipationMethod) {
    ParticipationMethod["FREE"] = "free";
    ParticipationMethod["PAID"] = "paid";
    ParticipationMethod["POINTS"] = "points";
    ParticipationMethod["INVITATION"] = "invitation";
})(ParticipationMethod || (exports.ParticipationMethod = ParticipationMethod = {}));
class CreateLotteryDto {
}
exports.CreateLotteryDto = CreateLotteryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(LotteryType),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ParticipationMethod),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "participation_method", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateLotteryDto.prototype, "participation_cost", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateLotteryDto.prototype, "max_participants", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "start_time", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "end_time", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateLotteryDto.prototype, "duration_minutes", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateLotteryDto.prototype, "auto_draw", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateLotteryDto.prototype, "allow_multiple_entries", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateLotteryDto.prototype, "max_entries_per_user", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateLotteryDto.prototype, "eligible_user_levels", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "rules", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateLotteryDto.prototype, "telegram_channel", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateLotteryDto.prototype, "require_telegram_join", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateLotteryDto.prototype, "prizes", void 0);
class CreatePrizeDto {
}
exports.CreatePrizeDto = CreatePrizeDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePrizeDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePrizeDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(PrizeType),
    __metadata("design:type", String)
], CreatePrizeDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreatePrizeDto.prototype, "value", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreatePrizeDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreatePrizeDto.prototype, "probability", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreatePrizeDto.prototype, "image_url", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreatePrizeDto.prototype, "is_grand_prize", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreatePrizeDto.prototype, "display_order", void 0);
class UpdateLotteryDto {
}
exports.UpdateLotteryDto = UpdateLotteryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(LotteryStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateLotteryDto.prototype, "participation_cost", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateLotteryDto.prototype, "max_participants", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "start_time", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "end_time", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateLotteryDto.prototype, "auto_draw", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateLotteryDto.prototype, "rules", void 0);
class ParticipateDto {
}
exports.ParticipateDto = ParticipateDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ParticipateDto.prototype, "lottery_id", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ParticipateDto.prototype, "entries", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ParticipateDto.prototype, "telegram_username", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ParticipateDto.prototype, "referral_code", void 0);
class DrawLotteryDto {
}
exports.DrawLotteryDto = DrawLotteryDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], DrawLotteryDto.prototype, "lottery_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], DrawLotteryDto.prototype, "commit_hash", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], DrawLotteryDto.prototype, "reveal_secret", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], DrawLotteryDto.prototype, "force_draw", void 0);
class LotteryFilterDto {
}
exports.LotteryFilterDto = LotteryFilterDto;
__decorate([
    (0, class_validator_1.IsEnum)(LotteryStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(LotteryType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ParticipationMethod),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "participation_method", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryFilterDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], LotteryFilterDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], LotteryFilterDto.prototype, "limit", void 0);
class ParticipantFilterDto {
}
exports.ParticipantFilterDto = ParticipantFilterDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ParticipantFilterDto.prototype, "lottery_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ParticipantFilterDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ParticipantFilterDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ParticipantFilterDto.prototype, "limit", void 0);
class WinnerFilterDto {
}
exports.WinnerFilterDto = WinnerFilterDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], WinnerFilterDto.prototype, "lottery_id", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], WinnerFilterDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(PrizeType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], WinnerFilterDto.prototype, "prize_type", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], WinnerFilterDto.prototype, "is_claimed", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], WinnerFilterDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], WinnerFilterDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], WinnerFilterDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], WinnerFilterDto.prototype, "limit", void 0);
class ClaimPrizeDto {
}
exports.ClaimPrizeDto = ClaimPrizeDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ClaimPrizeDto.prototype, "winner_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ClaimPrizeDto.prototype, "delivery_address", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ClaimPrizeDto.prototype, "contact_info", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ClaimPrizeDto.prototype, "notes", void 0);
class LotteryStatisticsDto {
}
exports.LotteryStatisticsDto = LotteryStatisticsDto;
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryStatisticsDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryStatisticsDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(LotteryType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], LotteryStatisticsDto.prototype, "type", void 0);
class TelegramLotteryDto {
}
exports.TelegramLotteryDto = TelegramLotteryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TelegramLotteryDto.prototype, "chat_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TelegramLotteryDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TelegramLotteryDto.prototype, "username", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], TelegramLotteryDto.prototype, "lottery_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], TelegramLotteryDto.prototype, "referral_code", void 0);
//# sourceMappingURL=lottery.dto.js.map