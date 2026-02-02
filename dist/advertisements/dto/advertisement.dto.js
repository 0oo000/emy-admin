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
exports.BulkAdActionDto = exports.AdPlacementDto = exports.AdStatisticsDto = exports.AdClickDto = exports.AdImpressionDto = exports.AdFilterDto = exports.UpdateAdvertisementDto = exports.CreateAdvertisementDto = exports.TargetType = exports.AdPosition = exports.AdStatus = exports.AdType = void 0;
const class_validator_1 = require("class-validator");
var AdType;
(function (AdType) {
    AdType["BANNER"] = "banner";
    AdType["POPUP"] = "popup";
    AdType["SIDEBAR"] = "sidebar";
    AdType["INLINE"] = "inline";
    AdType["VIDEO"] = "video";
    AdType["NATIVE"] = "native";
})(AdType || (exports.AdType = AdType = {}));
var AdStatus;
(function (AdStatus) {
    AdStatus["DRAFT"] = "draft";
    AdStatus["ACTIVE"] = "active";
    AdStatus["PAUSED"] = "paused";
    AdStatus["EXPIRED"] = "expired";
    AdStatus["REJECTED"] = "rejected";
})(AdStatus || (exports.AdStatus = AdStatus = {}));
var AdPosition;
(function (AdPosition) {
    AdPosition["HEADER"] = "header";
    AdPosition["FOOTER"] = "footer";
    AdPosition["SIDEBAR_LEFT"] = "sidebar_left";
    AdPosition["SIDEBAR_RIGHT"] = "sidebar_right";
    AdPosition["CONTENT_TOP"] = "content_top";
    AdPosition["CONTENT_BOTTOM"] = "content_bottom";
    AdPosition["CONTENT_MIDDLE"] = "content_middle";
    AdPosition["POPUP_CENTER"] = "popup_center";
    AdPosition["FLOATING"] = "floating";
})(AdPosition || (exports.AdPosition = AdPosition = {}));
var TargetType;
(function (TargetType) {
    TargetType["ALL_USERS"] = "all_users";
    TargetType["REGISTERED_USERS"] = "registered_users";
    TargetType["VIP_USERS"] = "vip_users";
    TargetType["NEW_USERS"] = "new_users";
    TargetType["CUSTOM"] = "custom";
})(TargetType || (exports.TargetType = TargetType = {}));
class CreateAdvertisementDto {
}
exports.CreateAdvertisementDto = CreateAdvertisementDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdType),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdPosition),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "position", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "content", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "image_url", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "video_url", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "target_url", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(1920),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "width", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(1080),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "height", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "priority", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "weight", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(TargetType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "target_type", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateAdvertisementDto.prototype, "target_user_levels", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateAdvertisementDto.prototype, "target_pages", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "max_impressions", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "max_clicks", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "daily_budget", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateAdvertisementDto.prototype, "is_responsive", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateAdvertisementDto.prototype, "show_close_button", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateAdvertisementDto.prototype, "auto_close_seconds", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "custom_css", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "custom_js", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateAdvertisementDto.prototype, "tags", void 0);
class UpdateAdvertisementDto {
}
exports.UpdateAdvertisementDto = UpdateAdvertisementDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdPosition),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "position", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "content", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "image_url", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "video_url", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "target_url", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(1920),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "width", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(1080),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "height", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "priority", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "weight", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(TargetType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "target_type", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdateAdvertisementDto.prototype, "target_user_levels", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdateAdvertisementDto.prototype, "target_pages", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "max_impressions", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "max_clicks", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "daily_budget", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateAdvertisementDto.prototype, "is_responsive", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateAdvertisementDto.prototype, "show_close_button", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAdvertisementDto.prototype, "auto_close_seconds", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "custom_css", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAdvertisementDto.prototype, "custom_js", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdateAdvertisementDto.prototype, "tags", void 0);
class AdFilterDto {
}
exports.AdFilterDto = AdFilterDto;
__decorate([
    (0, class_validator_1.IsEnum)(AdStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdPosition),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "position", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(TargetType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "target_type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdFilterDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], AdFilterDto.prototype, "tags", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AdFilterDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AdFilterDto.prototype, "limit", void 0);
class AdImpressionDto {
}
exports.AdImpressionDto = AdImpressionDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AdImpressionDto.prototype, "ad_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "page_url", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "referrer", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "user_agent", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "ip_address", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdImpressionDto.prototype, "session_id", void 0);
class AdClickDto {
}
exports.AdClickDto = AdClickDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AdClickDto.prototype, "ad_id", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AdClickDto.prototype, "impression_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "page_url", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "referrer", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "user_agent", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "ip_address", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdClickDto.prototype, "session_id", void 0);
class AdStatisticsDto {
}
exports.AdStatisticsDto = AdStatisticsDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AdStatisticsDto.prototype, "ad_id", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdStatisticsDto.prototype, "start_date", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdStatisticsDto.prototype, "end_date", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdStatisticsDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(AdPosition),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdStatisticsDto.prototype, "position", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdStatisticsDto.prototype, "group_by", void 0);
class AdPlacementDto {
}
exports.AdPlacementDto = AdPlacementDto;
__decorate([
    (0, class_validator_1.IsEnum)(AdPosition),
    __metadata("design:type", String)
], AdPlacementDto.prototype, "position", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdPlacementDto.prototype, "page_url", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdPlacementDto.prototype, "user_id", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(TargetType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdPlacementDto.prototype, "user_type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AdPlacementDto.prototype, "user_level", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AdPlacementDto.prototype, "limit", void 0);
class BulkAdActionDto {
}
exports.BulkAdActionDto = BulkAdActionDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], BulkAdActionDto.prototype, "ad_ids", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BulkAdActionDto.prototype, "action", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], BulkAdActionDto.prototype, "reason", void 0);
//# sourceMappingURL=advertisement.dto.js.map