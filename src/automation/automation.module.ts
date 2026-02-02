import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';

import { ScheduledJob } from './entities/scheduled-job.entity';
import { JobExecution } from './entities/job-execution.entity';
import { NotificationTemplate } from './entities/notification-template.entity';
import { NotificationRule } from './entities/notification-rule.entity';
import { NotificationQueue } from './entities/notification-queue.entity';
import { EmailConfig } from './entities/email-config.entity';
import { SmsConfig } from './entities/sms-config.entity';
import { WebhookConfig } from './entities/webhook-config.entity';
import { NotificationStats } from './entities/notification-stats.entity';
import { AutomationWorkflow } from './entities/automation-workflow.entity';
import { WorkflowExecution } from './entities/workflow-execution.entity';

import { AutomationController } from './automation.controller';
import { NotificationController } from './notification.controller';
import { WorkflowController } from './workflow.controller';

import { SchedulerService } from './services/scheduler.service';
import { NotificationService } from './services/notification.service';
import { EmailService } from './services/email.service';
import { SmsService } from './services/sms.service';
import { WebhookService } from './services/webhook.service';
import { TelegramService } from './services/telegram.service';
import { WorkflowService } from './services/workflow.service';
import { TemplateService } from './services/template.service';

import { NotificationProcessor } from './processors/notification.processor';
import { WorkflowProcessor } from './processors/workflow.processor';

// 定时任务处理器
import { SessionCleanupJob } from './jobs/session-cleanup.job';
import { StatisticsSnapshotJob } from './jobs/statistics-snapshot.job';
import { NotificationQueueJob } from './jobs/notification-queue.job';
import { AuditCleanupJob } from './jobs/audit-cleanup.job';
import { ServerHealthCheckJob } from './jobs/server-health-check.job';
import { ExpiredOrderJob } from './jobs/expired-order.job';
import { CommissionSettlementJob } from './jobs/commission-settlement.job';
import { DatabaseBackupJob } from './jobs/database-backup.job';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScheduledJob,
      JobExecution,
      NotificationTemplate,
      NotificationRule,
      NotificationQueue,
      EmailConfig,
      SmsConfig,
      WebhookConfig,
      NotificationStats,
      AutomationWorkflow,
      WorkflowExecution,
    ]),
    ScheduleModule.forRoot(),
    BullModule.registerQueue(
      {
        name: 'notifications',
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT) || 6379,
          password: process.env.REDIS_PASSWORD,
        },
      },
      {
        name: 'workflows',
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT) || 6379,
          password: process.env.REDIS_PASSWORD,
        },
      }
    ),
  ],
  controllers: [
    AutomationController,
    NotificationController,
    WorkflowController,
  ],
  providers: [
    SchedulerService,
    NotificationService,
    EmailService,
    SmsService,
    WebhookService,
    TelegramService,
    WorkflowService,
    TemplateService,
    NotificationProcessor,
    WorkflowProcessor,
    // 定时任务
    SessionCleanupJob,
    StatisticsSnapshotJob,
    NotificationQueueJob,
    AuditCleanupJob,
    ServerHealthCheckJob,
    ExpiredOrderJob,
    CommissionSettlementJob,
    DatabaseBackupJob,
  ],
  exports: [
    SchedulerService,
    NotificationService,
    EmailService,
    SmsService,
    WebhookService,
    TelegramService,
    WorkflowService,
    TemplateService,
  ],
})
export class AutomationModule {}
