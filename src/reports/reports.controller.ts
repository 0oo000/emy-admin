import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

import { ReportService } from './services/report.service';
import { DashboardService } from './services/dashboard.service';

@Controller('api/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class ReportsController {
  constructor(
    private reportService: ReportService,
    private dashboardService: DashboardService,
  ) {}

  // 报表定义管理
  @Get('definitions')
  async getReportDefinitions(
    @Query('report_type') reportType?: string,
    @Query('category') category?: string,
  ) {
    return await this.reportService.getReportDefinitions(reportType, category);
  }

  @Get('definitions/:id')
  async getReportDefinition(@Param('id') id: number) {
    return await this.reportService.getReportDefinition(id);
  }

  @Post('definitions')
  async createReportDefinition(@Body() data: {
    name: string;
    description?: string;
    report_type: string;
    category?: string;
    query_template: string;
    parameters?: any;
    chart_config?: any;
    is_public?: boolean;
    created_by: number;
  }) {
    return await this.reportService.createReportDefinition(data);
  }

  @Put('definitions/:id')
  async updateReportDefinition(@Param('id') id: number, @Body() data: any) {
    return await this.reportService.updateReportDefinition(id, data);
  }

  @Delete('definitions/:id')
  async deleteReportDefinition(@Param('id') id: number) {
    return await this.reportService.deleteReportDefinition(id);
  }

  // 报表生成和管理
  @Post('generate')
  async generateReport(@Body() data: {
    definition_id: number;
    parameters: any;
    format?: 'pdf' | 'excel' | 'csv' | 'json';
    generated_by: number;
  }) {
    return await this.reportService.generateReport(
      data.definition_id,
      data.parameters,
      data.format || 'json',
      data.generated_by
    );
  }

  @Get('instances')
  async getReportInstances(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('definition_id') definitionId?: number,
    @Query('status') status?: string,
    @Query('generated_by') generatedBy?: number,
  ) {
    const filters = { definition_id: definitionId, status, generated_by: generatedBy };
    return await this.reportService.getReportInstances(page, limit, filters);
  }

  @Get('instances/:id')
  async getReportInstance(@Param('id') id: number) {
    return await this.reportService.getReportInstance(id);
  }

  @Get('instances/:id/download')
  async downloadReport(@Param('id') id: number, @Res() res: Response) {
    const { filePath, fileName, mimeType } = await this.reportService.downloadReport(id);
    
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.sendFile(filePath);
  }

  @Delete('instances/:id')
  async deleteReportInstance(@Param('id') id: number) {
    return await this.reportService.deleteReportInstance(id);
  }

  // 预定义报表
  @Get('user-growth')
  async getUserGrowthReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return await this.reportService.getUserGrowthReport(startDate, endDate);
  }

  @Get('revenue')
  async getRevenueReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return await this.reportService.getRevenueReport(startDate, endDate);
  }

  @Get('server-performance')
  async getServerPerformanceReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return await this.reportService.getServerPerformanceReport(startDate, endDate);
  }

  @Get('agent-commission')
  async getAgentCommissionReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return await this.reportService.getAgentCommissionReport(startDate, endDate);
  }

  // 系统概览
  @Get('overview')
  async getSystemOverview() {
    return await this.dashboardService.getSystemOverview();
  }

  @Get('statistics/history')
  async getStatisticsHistory(
    @Query('type') type: 'daily' | 'weekly' | 'monthly' = 'daily',
    @Query('days') days: number = 30,
  ) {
    return await this.dashboardService.getStatisticsHistory(type, days);
  }
}
