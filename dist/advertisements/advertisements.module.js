"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvertisementsModule = void 0;
const common_1 = require("@nestjs/common");
const advertisements_controller_1 = require("./advertisements.controller");
const advertisements_service_1 = require("./advertisements.service");
const ad_targeting_service_1 = require("./ad-targeting.service");
const ad_analytics_service_1 = require("./ad-analytics.service");
const database_module_1 = require("../database/database.module");
const auth_module_1 = require("../auth/auth.module");
let AdvertisementsModule = class AdvertisementsModule {
};
exports.AdvertisementsModule = AdvertisementsModule;
exports.AdvertisementsModule = AdvertisementsModule = __decorate([
    (0, common_1.Module)({
        imports: [database_module_1.DatabaseModule, auth_module_1.AuthModule],
        controllers: [advertisements_controller_1.AdvertisementsController],
        providers: [
            advertisements_service_1.AdvertisementsService,
            ad_targeting_service_1.AdTargetingService,
            ad_analytics_service_1.AdAnalyticsService,
        ],
        exports: [
            advertisements_service_1.AdvertisementsService,
            ad_targeting_service_1.AdTargetingService,
            ad_analytics_service_1.AdAnalyticsService,
        ],
    })
], AdvertisementsModule);
//# sourceMappingURL=advertisements.module.js.map