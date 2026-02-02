import { Module } from '@nestjs/common';
import { MonitoringTempController } from './monitoring-temp.controller';
import { SecurityTempController } from './security-temp.controller';
import { TotpTempController } from './totp-temp.controller';
import {
  EmbyClustersController,
  ImportTasksController,
  ViolationsController,
  AlertsController,
  NotificationsController,
  MailConfigController,
  StatisticsController,
  AgentsController,
  AutomationController,
  ReportsController,
  SecurityTotpController,
} from './other-temp.controller';

@Module({
  controllers: [
    MonitoringTempController,
    SecurityTempController,
    TotpTempController,
    EmbyClustersController,
    ImportTasksController,
    ViolationsController,
    AlertsController,
    NotificationsController,
    MailConfigController,
    StatisticsController,
    AgentsController,
    AutomationController,
    ReportsController,
    SecurityTotpController,
  ],
})
export class TempApisModule {}

