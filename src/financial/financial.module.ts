import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscountCodesController } from './controllers/discount-codes.controller';
import { RedemptionCodesController } from './controllers/redemption-codes.controller';
import { BalanceAdjustmentsController } from './controllers/balance-adjustments.controller';
import { FinancialAuditController } from './controllers/financial-audit.controller';
import { DiscountCodesService } from './services/discount-codes.service';
import { RedemptionCodesService } from './services/redemption-codes.service';
import { BalanceAdjustmentsService } from './services/balance-adjustments.service';
import { FinancialAuditService } from './services/financial-audit.service';
import { FinancialConfigService } from './services/financial-config.service';
import { DiscountCode } from './entities/discount-code.entity';
import { DiscountCodeUsage } from './entities/discount-code-usage.entity';
import { RedemptionCode } from './entities/redemption-code.entity';
import { RedemptionCodeBatch } from './entities/redemption-code-batch.entity';
import { BalanceAdjustment } from './entities/balance-adjustment.entity';
import { FinancialAuditLog } from './entities/financial-audit-log.entity';
import { FinancialConfig } from './entities/financial-config.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DiscountCode,
      DiscountCodeUsage,
      RedemptionCode,
      RedemptionCodeBatch,
      BalanceAdjustment,
      FinancialAuditLog,
      FinancialConfig,
    ]),
    AuthModule,
  ],
  controllers: [
    DiscountCodesController,
    RedemptionCodesController,
    BalanceAdjustmentsController,
    FinancialAuditController,
  ],
  providers: [
    DiscountCodesService,
    RedemptionCodesService,
    BalanceAdjustmentsService,
    FinancialAuditService,
    FinancialConfigService,
  ],
  exports: [
    DiscountCodesService,
    RedemptionCodesService,
    BalanceAdjustmentsService,
    FinancialAuditService,
    FinancialConfigService,
  ],
})
export class FinancialModule {}
