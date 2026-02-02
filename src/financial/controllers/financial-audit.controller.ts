import { 
  Controller, 
  Get, 
  Query, 
  Param, 
  ParseIntPipe,
  UseGuards,
  Response
} from '@nestjs/common';
import { Response as ExpressResponse } from 'express';
import { FinancialAuditService, AuditLogQueryDto } from '../services/financial-audit.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('financial/audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'financial_manager')
export class FinancialAuditController {
  constructor(private readonly auditService: FinancialAuditService) {}

  @Get()
  async findAll(@Query() query: AuditLogQueryDto) {
    return this.auditService.findAll(query);
  }

  @Get('statistics')
  async getStatistics(@Query('start_date') startDate?: string, @Query('end_date') endDate?: string) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.auditService.getStatistics(start, end);
  }

  @Get('high-risk')
  async getHighRiskOperations(@Query('limit') limit?: number) {
    return this.auditService.getRecentHighRiskOperations(limit);
  }

  @Get('daily-counts')
  async getDailyOperationCounts(@Query('days') days?: number) {
    return this.auditService.getDailyOperationCounts(days);
  }

  @Get('search')
  async searchLogs(@Query('q') searchTerm: string, @Query('limit') limit?: number) {
    return this.auditService.searchLogs(searchTerm, limit);
  }

  @Get('entity/:entityType/:entityId')
  async findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId', ParseIntPipe) entityId: number
  ) {
    return this.auditService.findByEntity(entityType, entityId);
  }

  @Get('entity/:entityType/:entityId/timeline')
  async getOperationTimeline(
    @Param('entityType') entityType: string,
    @Param('entityId', ParseIntPipe) entityId: number
  ) {
    return this.auditService.getOperationTimeline(entityType, entityId);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId', ParseIntPipe) userId: number, @Query('limit') limit?: number) {
    return this.auditService.findByUser(userId, limit);
  }

  @Get('operator/:operatorId')
  async findByOperator(@Param('operatorId', ParseIntPipe) operatorId: number, @Query('limit') limit?: number) {
    return this.auditService.findByOperator(operatorId, limit);
  }

  @Get('operator/:operatorId/activity')
  async getOperatorActivity(@Param('operatorId', ParseIntPipe) operatorId: number, @Query('days') days?: number) {
    return this.auditService.getOperatorActivity(operatorId, days);
  }

  @Get('export')
  async exportLogs(@Query() query: AuditLogQueryDto, @Response() res: ExpressResponse) {
    const logs = await this.auditService.exportLogs(query);
    
    // 设置CSV响应头
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=financial_audit_logs.csv');
    
    // 生成CSV内容
    const csvHeader = 'ID,操作类型,实体类型,实体ID,用户ID,操作员ID,操作时间,风险等级,IP地址\n';
    const csvRows = logs.map(log => [
      log.id,
      log.operation_display,
      log.entity_type,
      log.entity_id,
      log.user_id || '',
      log.operator_id,
      log.created_at.toISOString(),
      log.risk_level,
      log.ip_address || ''
    ].join(',')).join('\n');
    
    res.send(csvHeader + csvRows);
  }
}
