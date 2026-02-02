import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { ReportDefinition } from './entities/report-definition.entity';
import { ReportInstance } from './entities/report-instance.entity';
import { ReportDataCache } from './entities/report-data-cache.entity';
import { Dashboard } from './entities/dashboard.entity';
import { DashboardWidget } from './entities/dashboard-widget.entity';
import { AnalysisJob } from './entities/analysis-job.entity';
import { StatisticsSnapshot } from './entities/statistics-snapshot.entity';

import { ReportsController } from './reports.controller';
import { DashboardController } from './dashboard.controller';
import { AnalyticsController } from './analytics.controller';

import { ReportService } from './services/report.service';
import { DashboardService } from './services/dashboard.service';
import { AnalyticsService } from './services/analytics.service';
import { DataExportService } from './services/data-export.service';
import { StatisticsService } from './services/statistics.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReportDefinition,
      ReportInstance,
      ReportDataCache,
      Dashboard,
      DashboardWidget,
      AnalysisJob,
      StatisticsSnapshot,
    ]),
    ScheduleModule.forRoot(),
  ],
  controllers: [
    ReportsController,
    DashboardController,
    AnalyticsController,
  ],
  providers: [
    ReportService,
    DashboardService,
    AnalyticsService,
    DataExportService,
    StatisticsService,
  ],
  exports: [
    ReportService,
    DashboardService,
    AnalyticsService,
    DataExportService,
    StatisticsService,
  ],
})
export class ReportsModule {}
