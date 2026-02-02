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
exports.CustomerServiceResponseDto = exports.UpdateCustomerServiceDto = exports.CreateCustomerServiceDto = exports.CustomerServiceType = void 0;
const class_validator_1 = require("class-validator");
var CustomerServiceType;
(function (CustomerServiceType) {
    CustomerServiceType["TELEGRAM"] = "telegram";
    CustomerServiceType["WECHAT"] = "wechat";
    CustomerServiceType["QQ"] = "qq";
    CustomerServiceType["EMAIL"] = "email";
    CustomerServiceType["PHONE"] = "phone";
    CustomerServiceType["CUSTOM_LINK"] = "custom_link";
    CustomerServiceType["LIVE_CHAT"] = "live_chat";
})(CustomerServiceType || (exports.CustomerServiceType = CustomerServiceType = {}));
class CreateCustomerServiceDto {
}
exports.CreateCustomerServiceDto = CreateCustomerServiceDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(CustomerServiceType),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "icon", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "label", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "value", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCustomerServiceDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateCustomerServiceDto.prototype, "is_enabled", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateCustomerServiceDto.prototype, "display_order", void 0);
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateCustomerServiceDto.prototype, "config_data", void 0);
class UpdateCustomerServiceDto {
}
exports.UpdateCustomerServiceDto = UpdateCustomerServiceDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(CustomerServiceType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "icon", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "label", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "value", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCustomerServiceDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateCustomerServiceDto.prototype, "is_enabled", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateCustomerServiceDto.prototype, "display_order", void 0);
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], UpdateCustomerServiceDto.prototype, "config_data", void 0);
class CustomerServiceResponseDto {
}
exports.CustomerServiceResponseDto = CustomerServiceResponseDto;
//# sourceMappingURL=customer-service.dto.js.map