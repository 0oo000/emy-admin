import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { DataConsistencyAudit } from './entities/data-consistency-audit.entity';
import { DataInconsistency } from './entities/data-inconsistency.entity';
import { PlaybackViolation } from './entities/playback-violation.entity';
import { ViolationRule } from './entities/violation-rule.entity';
import { EmbyImportJob } from './entities/emby-import-job.entity';
import { EmbyImportDetail } from './entities/emby-import-detail.entity';
import { SystemMetric } from './entities/system-metric.entity';
import { SystemAlert } from './entities/system-alert.entity';

import { MonitoringController } from './monitoring.controller';
import { DataConsistencyService } from './services/data-consistency.service';
import { ViolationMonitoringService } from './services/violation-monitoring.service';
import { EmbyImportService } from './services/emby-import.service';
import { SystemMetricsService } from './services/system-metrics.service';
import { AlertService } from './services/alert.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DataConsistencyAudit,
      DataInconsistency,
      PlaybackViolation,
      ViolationRule,
      EmbyImportJob,
      EmbyImportDetail,
      SystemMetric,
      SystemAlert,
    ]),
    ScheduleModule.forRoot(),
  ],
  controllers: [MonitoringController],
  providers: [
    DataConsistencyService,
    ViolationMonitoringService,
    EmbyImportService,
    SystemMetricsService,
    AlertService,
  ],
  exports: [
    DataConsistencyService,
    ViolationMonitoringService,
    EmbyImportService,
    SystemMetricsService,
    AlertService,
  ],
})
export class MonitoringModule {}
