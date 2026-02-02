import { Controller, Get, Query } from '@nestjs/common';

@Controller('api/monitoring')
export class MonitoringTempController {
  
  @Get('overview')
  getOverview() {
    return {
      audit: { total: 0, pending: 0, completed: 0, failed: 0 },
      violations: { total: 0, today: 0, resolved: 0, pending: 0 },
      imports: { total: 0, success: 0, failed: 0, pending: 0 },
      alerts: { total: 0, critical: 0, warning: 0, info: 0 },
      metrics: { cpu: 0, memory: 0, disk: 0, network: 0 }
    };
  }

  @Get('audits')
  getAudits(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { data: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get('violations')
  getViolations(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { data: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get('import-jobs')
  getImportJobs(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { data: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get('alerts')
  getAlerts(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { data: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get('emby-servers')
  getEmbyServers() {
    return { data: [], total: 0 };
  }

  @Get('metrics')
  getMetrics(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { data: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get('statistics')
  getStatistics() {
    return { data: {} };
  }

  @Get('emby-imports')
  getEmbyImports(@Query('page') page = 1, @Query('limit') limit = 20) {
    return { jobs: [], total: 0, page: Number(page), limit: Number(limit) };
  }
}

