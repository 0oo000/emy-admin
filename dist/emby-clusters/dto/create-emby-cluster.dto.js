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
exports.EmbyClusterHealthDto = exports.UpdateEmbyClusterDto = exports.CreateEmbyClusterDto = void 0;
const class_validator_1 = require("class-validator");
class CreateEmbyClusterDto {
}
exports.CreateEmbyClusterDto = CreateEmbyClusterDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "url", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "api_key", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(['active', 'inactive', 'maintenance']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(999),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateEmbyClusterDto.prototype, "priority", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(10000),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateEmbyClusterDto.prototype, "max_users", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(['round_robin', 'least_users', 'least_load', 'priority']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "load_balance_strategy", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateEmbyClusterDto.prototype, "auto_sync", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateEmbyClusterDto.prototype, "region", void 0);
class UpdateEmbyClusterDto {
}
exports.UpdateEmbyClusterDto = UpdateEmbyClusterDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "url", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "api_key", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(['active', 'inactive', 'maintenance']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(999),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateEmbyClusterDto.prototype, "priority", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(10000),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateEmbyClusterDto.prototype, "max_users", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(['round_robin', 'least_users', 'least_load', 'priority']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "load_balance_strategy", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateEmbyClusterDto.prototype, "auto_sync", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateEmbyClusterDto.prototype, "region", void 0);
class EmbyClusterHealthDto {
}
exports.EmbyClusterHealthDto = EmbyClusterHealthDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "cpu_usage", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "memory_usage", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "bandwidth_usage", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "active_streams", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "current_users", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], EmbyClusterHealthDto.prototype, "is_online", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], EmbyClusterHealthDto.prototype, "response_time", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], EmbyClusterHealthDto.prototype, "server_info", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], EmbyClusterHealthDto.prototype, "version", void 0);
//# sourceMappingURL=create-emby-cluster.dto.js.map