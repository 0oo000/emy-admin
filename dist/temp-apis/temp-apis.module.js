"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TempApisModule = void 0;
const common_1 = require("@nestjs/common");
const monitoring_temp_controller_1 = require("./monitoring-temp.controller");
const security_temp_controller_1 = require("./security-temp.controller");
const totp_temp_controller_1 = require("./totp-temp.controller");
const other_temp_controller_1 = require("./other-temp.controller");
let TempApisModule = class TempApisModule {
};
exports.TempApisModule = TempApisModule;
exports.TempApisModule = TempApisModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            monitoring_temp_controller_1.MonitoringTempController,
            security_temp_controller_1.SecurityTempController,
            totp_temp_controller_1.TotpTempController,
            other_temp_controller_1.EmbyClustersController,
            other_temp_controller_1.ImportTasksController,
            other_temp_controller_1.ViolationsController,
            other_temp_controller_1.AlertsController,
            other_temp_controller_1.NotificationsController,
            other_temp_controller_1.MailConfigController,
            other_temp_controller_1.StatisticsController,
            other_temp_controller_1.AgentsController,
            other_temp_controller_1.AutomationController,
            other_temp_controller_1.ReportsController,
            other_temp_controller_1.SecurityTotpController,
        ],
    })
], TempApisModule);
//# sourceMappingURL=temp-apis.module.js.map