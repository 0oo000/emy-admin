import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ReportDefinition } from '../entities/report-definition.entity';
import { ReportInstance } from '../entities/report-instance.entity';
import { ReportDataCache } from '../entities/report-data-cache.entity';
import { DataExportService } from './data-export.service';

@Injectable()
export class ReportService {
  private readonly logger = new Logger(ReportService.name);

  constructor(
    @InjectRepository(ReportDefinition)
    private definitionRepository: Repository<ReportDefinition>,
    @InjectRepository(ReportInstance)
    private instanceRepository: Repository<ReportInstance>,
    @InjectRepository(ReportDataCache)
    private cacheRepository: Repository<ReportDataCache>,
    private dataSource: DataSource,
    private dataExportService: DataExportService,
  ) {}

  // 每天凌晨清理过期的报表缓存
  @Cron('0 1 * * *')
  async cleanupExpiredCache() {
    this.logger.log('清理过期的报表缓存');
    
    await this.cacheRepository.delete({
      expires_at: new Date(),
    });
  }

  async getReportDefinitions(reportType?: string, category?: string) {
    const where: any = { is_active: true };
    if (reportType) where.report_type = reportType;
    if (category) where.category = category;

    return await this.definitionRepository.find({
      where,
      order: { created_at: 'DESC' },
    });
  }

  async getReportDefinition(id: number) {
    const definition = await this.definitionRepository.findOne({
      where: { id },
    });

    if (!definition) {
      throw new Error('报表定义不存在');
    }

    return definition;
  }

  async createReportDefinition(data: {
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
    const definition = this.definitionRepository.create(data);
    return await this.definitionRepository.save(definition);
  }

  async updateReportDefinition(id: number, data: Partial<ReportDefinition>) {
    const definition = await this.getReportDefinition(id);
    Object.assign(definition, data);
    return await this.definitionRepository.save(definition);
  }

  async deleteReportDefinition(id: number) {
    const definition = await this.getReportDefinition(id);
    definition.is_active = false;
    return await this.definitionRepository.save(definition);
  }

  async generateReport(
    definitionId: number,
    parameters: any,
    format: 'pdf' | 'excel' | 'csv' | 'json' = 'json',
    generatedBy: number
  ) {
    const definition = await this.getReportDefinition(definitionId);
    
    // 创建报表实例
    const instance = this.instanceRepository.create({
      definition_id: definitionId,
      name: `${definition.name}_${new Date().toISOString().split('T')[0]}`,
      parameters,
      file_format: format,
      generated_by: generatedBy,
      status: 'pending',
    });

    const savedInstance = await this.instanceRepository.save(instance);

    // 异步生成报表
    this.executeReportGeneration(savedInstance.id).catch(error => {
      this.logger.error(`报表生成失败: ${savedInstance.id}`, error);
    });

    return savedInstance;
  }

  async executeReportGeneration(instanceId: number) {
    const instance = await this.instanceRepository.findOne({
      where: { id: instanceId },
      relations: ['definition'],
    });

    if (!instance) {
      throw new Error('报表实例不存在');
    }

    try {
      instance.status = 'generating';
      instance.generated_at = new Date();
      await this.instanceRepository.save(instance);

      // 执行查询获取数据
      const data = await this.executeReportQuery(
        instance.definition.query_template,
        instance.parameters
      );

      // 根据格式导出数据
      const filePath = await this.dataExportService.exportData(
        data,
        instance.file_format,
        {
          title: instance.name,
          chartConfig: instance.definition.chart_config,
        }
      );

      // 更新实例状态
      instance.status = 'completed';
      instance.file_path = filePath;
      instance.file_size = await this.getFileSize(filePath);
      instance.expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7天后过期

    } catch (error) {
      instance.status = 'failed';
      instance.error_message = error.message;
      this.logger.error(`报表生成失败: ${instanceId}`, error);
    }

    await this.instanceRepository.save(instance);
  }

  async executeReportQuery(queryTemplate: string, parameters: any): Promise<any[]> {
    try {
      // 检查缓存
      const cacheKey = this.generateCacheKey(queryTemplate, parameters);
      const cached = await this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      // 替换查询参数
      let query = queryTemplate;
      const paramValues = [];

      // 简单的参数替换（实际项目中应该使用更安全的方式）
      if (parameters) {
        Object.keys(parameters).forEach((key, index) => {
          query = query.replace('?', '$' + (index + 1));
          paramValues.push(parameters[key]);
        });
      }

      // 执行查询
      const result = await this.dataSource.query(query, paramValues);

      // 缓存结果
      await this.cacheData(cacheKey, result, 'report');

      return result;

    } catch (error) {
      this.logger.error('执行报表查询失败', error);
      throw new Error(`查询执行失败: ${error.message}`);
    }
  }

  async getReportInstances(page: number = 1, limit: number = 20, filters: any = {}) {
    const where: any = {};
    if (filters.definition_id) where.definition_id = filters.definition_id;
    if (filters.status) where.status = filters.status;
    if (filters.generated_by) where.generated_by = filters.generated_by;

    const [instances, total] = await this.instanceRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['definition'],
    });

    return {
      instances,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getReportInstance(id: number) {
    const instance = await this.instanceRepository.findOne({
      where: { id },
      relations: ['definition'],
    });

    if (!instance) {
      throw new Error('报表实例不存在');
    }

    return instance;
  }

  async downloadReport(id: number) {
    const instance = await this.getReportInstance(id);
    
    if (instance.status !== 'completed' || !instance.file_path) {
      throw new Error('报表尚未生成完成');
    }

    // 增加下载次数
    instance.download_count += 1;
    await this.instanceRepository.save(instance);

    return {
      filePath: instance.file_path,
      fileName: `${instance.name}.${instance.file_format}`,
      mimeType: this.getMimeType(instance.file_format),
    };
  }

  async deleteReportInstance(id: number) {
    const instance = await this.getReportInstance(id);
    
    // 删除文件
    if (instance.file_path) {
      await this.dataExportService.deleteFile(instance.file_path);
    }

    await this.instanceRepository.remove(instance);
  }

  private generateCacheKey(query: string, parameters: any): string {
    const content = JSON.stringify({ query, parameters });
    return Buffer.from(content).toString('base64').substring(0, 255);
  }

  private async getCachedData(cacheKey: string): Promise<any[] | null> {
    const cached = await this.cacheRepository.findOne({
      where: { 
        cache_key: cacheKey,
        expires_at: new Date(),
      },
    });

    return cached ? cached.data : null;
  }

  private async cacheData(cacheKey: string, data: any[], reportType: string) {
    const cache = this.cacheRepository.create({
      cache_key: cacheKey,
      report_type: reportType,
      data,
      expires_at: new Date(Date.now() + 60 * 60 * 1000), // 1小时缓存
    });

    await this.cacheRepository.save(cache);
  }

  private async getFileSize(filePath: string): Promise<number> {
    try {
      const fs = require('fs').promises;
      const stats = await fs.stat(filePath);
      return stats.size;
    } catch (error) {
      return 0;
    }
  }

  private getMimeType(format: string): string {
    const mimeTypes = {
      pdf: 'application/pdf',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      csv: 'text/csv',
      json: 'application/json',
    };
    return mimeTypes[format] || 'application/octet-stream';
  }

  // 预定义报表方法
  async getUserGrowthReport(startDate: string, endDate: string) {
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as new_users,
        SUM(COUNT(*)) OVER (ORDER BY DATE(created_at)) as total_users
      FROM users 
      WHERE created_at >= ? AND created_at <= ?
      GROUP BY DATE(created_at) 
      ORDER BY date
    `;

    return await this.executeReportQuery(query, { startDate, endDate });
  }

  async getRevenueReport(startDate: string, endDate: string) {
    const query = `
      SELECT 
        DATE(p.created_at) as date,
        SUM(p.amount) as daily_revenue,
        COUNT(p.id) as order_count,
        AVG(p.amount) as avg_order_value
      FROM payments p
      WHERE p.status = 'completed' 
        AND p.created_at >= ? 
        AND p.created_at <= ?
      GROUP BY DATE(p.created_at) 
      ORDER BY date
    `;

    return await this.executeReportQuery(query, { startDate, endDate });
  }

  async getServerPerformanceReport(startDate: string, endDate: string) {
    const query = `
      SELECT 
        ec.server_name,
        AVG(sm.metric_value) as avg_value,
        sm.metric_name,
        sm.metric_unit
      FROM system_metrics sm
      JOIN emby_clusters ec ON sm.emby_server_id = ec.id
      WHERE sm.recorded_at >= ? 
        AND sm.recorded_at <= ?
        AND sm.metric_type = 'server_performance'
      GROUP BY ec.server_name, sm.metric_name, sm.metric_unit
      ORDER BY ec.server_name, sm.metric_name
    `;

    return await this.executeReportQuery(query, { startDate, endDate });
  }

  async getAgentCommissionReport(startDate: string, endDate: string) {
    const query = `
      SELECT 
        u.username,
        u.email,
        COUNT(ac.id) as commission_count,
        SUM(ac.commission_amount) as total_commission,
        AVG(ac.commission_amount) as avg_commission,
        ac.commission_rate
      FROM agent_commissions ac
      JOIN users u ON ac.agent_id = u.id
      WHERE ac.created_at >= ? 
        AND ac.created_at <= ?
      GROUP BY ac.agent_id, ac.commission_rate
      ORDER BY total_commission DESC
    `;

    return await this.executeReportQuery(query, { startDate, endDate });
  }
}
