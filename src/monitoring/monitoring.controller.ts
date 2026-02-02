import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

import { DataConsistencyService } from './services/data-consistency.service';
import { ViolationMonitoringService } from './services/violation-monitoring.service';
import { EmbyImportService } from './services/emby-import.service';
import { SystemMetricsService } from './services/system-metrics.service';
import { AlertService } from './services/alert.service';

@Controller('api/monitoring')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class MonitoringController {
  constructor(
    private dataConsistencyService: DataConsistencyService,
    private violationMonitoringService: ViolationMonitoringService,
    private embyImportService: EmbyImportService,
    private systemMetricsService: SystemMetricsService,
    private alertService: AlertService,
  ) {}

  // 数据一致性审计相关接口
  @Get('audits')
  async getAudits(@Query('page') page: number = 1, @Query('limit') limit: number = 20) {
    return await this.dataConsistencyService.getAuditHistory(page, limit);
  }

  @Post('audits/start')
  async startAudit(@Body('audit_type') auditType: string) {
    return await this.dataConsistencyService.startAudit(auditType);
  }

  @Get('audits/:id/inconsistencies')
  async getAuditInconsistencies(@Param('id') auditId: number) {
    return await this.dataConsistencyService.getInconsistencies(auditId);
  }

  @Get('inconsistencies')
  async getInconsistencies(@Query('status') status?: string) {
    return await this.dataConsistencyService.getInconsistencies(undefined, status);
  }

  @Put('inconsistencies/:id/resolve')
  async resolveInconsistency(
    @Param('id') id: number,
    @Body('resolved_by') resolvedBy: number,
    @Body('notes') notes: string,
  ) {
    return await this.dataConsistencyService.resolveInconsistency(id, resolvedBy, notes);
  }

  // 违规监控相关接口
  @Get('violations')
  async getViolations(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('user_id') userId?: number,
    @Query('violation_type') violationType?: string,
    @Query('severity') severity?: string,
  ) {
    const filters = { user_id: userId, violation_type: violationType, severity };
    return await this.violationMonitoringService.getViolations(page, limit, filters);
  }

  @Get('violation-rules')
  async getViolationRules() {
    return await this.violationMonitoringService.getViolationRules();
  }

  @Put('violation-rules/:id')
  async updateViolationRule(@Param('id') id: number, @Body() updateData: any) {
    return await this.violationMonitoringService.updateViolationRule(id, updateData);
  }

  @Post('violations/check')
  async manualViolationCheck() {
    await this.violationMonitoringService.checkViolations();
    return { message: '违规检查已启动' };
  }

  // Emby导入相关接口
  @Get('emby-imports')
  async getImportJobs(@Query('page') page: number = 1, @Query('limit') limit: number = 20) {
    return await this.embyImportService.getImportJobs(page, limit);
  }

  @Post('emby-imports/start')
  async startImportJob(@Body() importData: {
    emby_server_id: number;
    job_type: 'full_import' | 'incremental_import' | 'sync_update';
    started_by: number;
    config?: any;
  }) {
    return await this.embyImportService.startImportJob(
      importData.emby_server_id,
      importData.job_type,
      importData.started_by,
      importData.config,
    );
  }

  @Get('emby-imports/:id')
  async getImportJobDetails(@Param('id') jobId: number) {
    return await this.embyImportService.getImportJobDetails(jobId);
  }

  @Put('emby-imports/:id/cancel')
  async cancelImportJob(@Param('id') jobId: number) {
    return await this.embyImportService.cancelImportJob(jobId);
  }

  // 系统指标相关接口
  @Get('metrics')
  async getSystemMetrics(
    @Query('metric_type') metricType?: string,
    @Query('start_time') startTime?: string,
    @Query('end_time') endTime?: string,
  ) {
    return await this.systemMetricsService.getMetrics(metricType, startTime, endTime);
  }

  @Post('metrics/record')
  async recordMetric(@Body() metricData: {
    metric_type: string;
    metric_name: string;
    metric_value: number;
    metric_unit?: string;
    tags?: any;
    emby_server_id?: number;
  }) {
    return await this.systemMetricsService.recordMetric(metricData);
  }

  @Get('metrics/dashboard')
  async getMetricsDashboard() {
    return await this.systemMetricsService.getDashboardData();
  }

  // 系统告警相关接口
  @Get('alerts')
  async getAlerts(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string,
    @Query('severity') severity?: string,
  ) {
    const filters = { status, severity };
    return await this.alertService.getAlerts(page, limit, filters);
  }

  @Post('alerts')
  async createAlert(@Body() alertData: {
    alert_type: string;
    severity: string;
    title: string;
    message: string;
    source_type?: string;
    source_id?: string;
    metadata?: any;
  }) {
    return await this.alertService.createAlert(alertData);
  }

  @Put('alerts/:id/acknowledge')
  async acknowledgeAlert(@Param('id') id: number, @Body('acknowledged_by') acknowledgedBy: number) {
    return await this.alertService.acknowledgeAlert(id, acknowledgedBy);
  }

  @Put('alerts/:id/resolve')
  async resolveAlert(
    @Param('id') id: number,
    @Body('resolved_by') resolvedBy: number,
    @Body('resolution_notes') notes: string,
  ) {
    return await this.alertService.resolveAlert(id, resolvedBy, notes);
  }

  @Delete('alerts/:id')
  async deleteAlert(@Param('id') id: number) {
    return await this.alertService.deleteAlert(id);
  }

  // 系统概览接口
  @Get('overview')
  async getSystemOverview() {
    const [
      auditSummary,
      violationSummary,
      importSummary,
      alertSummary,
      metricsSummary,
    ] = await Promise.all([
      this.getAuditSummary(),
      this.getViolationSummary(),
      this.getImportSummary(),
      this.getAlertSummary(),
      this.getMetricsSummary(),
    ]);

    return {
      audit: auditSummary,
      violations: violationSummary,
      imports: importSummary,
      alerts: alertSummary,
      metrics: metricsSummary,
    };
  }

  private async getAuditSummary() {
    const recent = await this.dataConsistencyService.getAuditHistory(1, 5);
    const inconsistencies = await this.dataConsistencyService.getInconsistencies();
    
    return {
      total_audits: recent.total,
      recent_audits: recent.audits,
      pending_inconsistencies: inconsistencies.filter(i => i.status === 'pending').length,
      total_inconsistencies: inconsistencies.length,
    };
  }

  private async getViolationSummary() {
    const recent = await this.violationMonitoringService.getViolations(1, 5);
    
    return {
      total_violations: recent.total,
      recent_violations: recent.violations,
      critical_violations: recent.violations.filter(v => v.severity === 'critical').length,
    };
  }

  private async getImportSummary() {
    const recent = await this.embyImportService.getImportJobs(1, 5);
    
    return {
      total_jobs: recent.total,
      recent_jobs: recent.jobs,
      running_jobs: recent.jobs.filter(j => j.status === 'running').length,
    };
  }

  private async getAlertSummary() {
    const recent = await this.alertService.getAlerts(1, 5);
    
    return {
      total_alerts: recent.total,
      recent_alerts: recent.alerts,
      active_alerts: recent.alerts.filter(a => a.status === 'active').length,
    };
  }

  private async getMetricsSummary() {
    const dashboard = await this.systemMetricsService.getDashboardData();
    
    return dashboard;
  }
}
