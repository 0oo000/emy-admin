"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const discount_codes_controller_1 = require("./controllers/discount-codes.controller");
const redemption_codes_controller_1 = require("./controllers/redemption-codes.controller");
const balance_adjustments_controller_1 = require("./controllers/balance-adjustments.controller");
const financial_audit_controller_1 = require("./controllers/financial-audit.controller");
const discount_codes_service_1 = require("./services/discount-codes.service");
const redemption_codes_service_1 = require("./services/redemption-codes.service");
const balance_adjustments_service_1 = require("./services/balance-adjustments.service");
const financial_audit_service_1 = require("./services/financial-audit.service");
const financial_config_service_1 = require("./services/financial-config.service");
const discount_code_entity_1 = require("./entities/discount-code.entity");
const discount_code_usage_entity_1 = require("./entities/discount-code-usage.entity");
const redemption_code_entity_1 = require("./entities/redemption-code.entity");
const redemption_code_batch_entity_1 = require("./entities/redemption-code-batch.entity");
const balance_adjustment_entity_1 = require("./entities/balance-adjustment.entity");
const financial_audit_log_entity_1 = require("./entities/financial-audit-log.entity");
const financial_config_entity_1 = require("./entities/financial-config.entity");
const auth_module_1 = require("../auth/auth.module");
let FinancialModule = class FinancialModule {
};
exports.FinancialModule = FinancialModule;
exports.FinancialModule = FinancialModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                discount_code_entity_1.DiscountCode,
                discount_code_usage_entity_1.DiscountCodeUsage,
                redemption_code_entity_1.RedemptionCode,
                redemption_code_batch_entity_1.RedemptionCodeBatch,
                balance_adjustment_entity_1.BalanceAdjustment,
                financial_audit_log_entity_1.FinancialAuditLog,
                financial_config_entity_1.FinancialConfig,
            ]),
            auth_module_1.AuthModule,
        ],
        controllers: [
            discount_codes_controller_1.DiscountCodesController,
            redemption_codes_controller_1.RedemptionCodesController,
            balance_adjustments_controller_1.BalanceAdjustmentsController,
            financial_audit_controller_1.FinancialAuditController,
        ],
        providers: [
            discount_codes_service_1.DiscountCodesService,
            redemption_codes_service_1.RedemptionCodesService,
            balance_adjustments_service_1.BalanceAdjustmentsService,
            financial_audit_service_1.FinancialAuditService,
            financial_config_service_1.FinancialConfigService,
        ],
        exports: [
            discount_codes_service_1.DiscountCodesService,
            redemption_codes_service_1.RedemptionCodesService,
            balance_adjustments_service_1.BalanceAdjustmentsService,
            financial_audit_service_1.FinancialAuditService,
            financial_config_service_1.FinancialConfigService,
        ],
    })
], FinancialModule);
//# sourceMappingURL=financial.module.js.map