import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AdStatisticsDto } from './dto/advertisement.dto';
import { toNumber, firstOrDefault } from '../utils/type-helpers';

@Injectable()
export class AdAnalyticsService {
  private readonly logger = new Logger(AdAnalyticsService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async getAdStatistics(adId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 基础统计
      const basicStats = await knex('advertisements')
        .select([
          'id',
          'title',
          'type',
          'position',
          'current_impressions',
          'current_clicks',
          'total_spent',
          'daily_budget'
        ])
        .where('id', adId)
        .first();

      if (!basicStats) {
        return null;
      }

      // 计算CTR
      const ctr = basicStats.current_impressions > 0 ? 
        (basicStats.current_clicks / basicStats.current_impressions) * 100 : 0;

      // 计算CPC和CPM
      const cpc = basicStats.current_clicks > 0 ? 
        basicStats.total_spent / basicStats.current_clicks : 0;
      const cpm = basicStats.current_impressions > 0 ? 
        (basicStats.total_spent / basicStats.current_impressions) * 1000 : 0;

      // 每日统计
      const dailyStats = await knex('ad_impressions')
        .select([
          knex.raw('DATE(ad_impressions.created_at) as date'),
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks'),
          knex.raw('COALESCE(SUM(ad_costs.cost), 0) as spent')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .leftJoin('ad_costs', function() {
          this.on('ad_costs.ad_id', '=', 'ad_impressions.ad_id')
              .andOn(knex.raw('DATE(ad_costs.created_at)') as any, '=', knex.raw('DATE(ad_impressions.created_at)') as any);
        })
        .where('ad_impressions.ad_id', adId)
        .groupBy(knex.raw('DATE(ad_impressions.created_at)'))
        .orderBy('date', 'desc')
        .limit(30);

      // 页面表现
      const topPages = await knex('ad_impressions')
        .select([
          'page_url',
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .where('ad_impressions.ad_id', adId)
        .groupBy('page_url')
        .orderBy('impressions', 'desc')
        .limit(10);

      // 设备分析
      const deviceBreakdown = await knex('ad_impressions')
        .select([
          knex.raw(`CASE
            WHEN user_agent LIKE "%Mobile%" THEN "Mobile"
            WHEN user_agent LIKE "%Tablet%" THEN "Tablet"
            ELSE "Desktop"
          END as device_type`),
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .where('ad_impressions.ad_id', adId)
        .groupBy(knex.raw(`CASE
          WHEN user_agent LIKE "%Mobile%" THEN "Mobile"
          WHEN user_agent LIKE "%Tablet%" THEN "Tablet"
          ELSE "Desktop"
        END`));

      // 时间分析
      const hourlyPerformance = await knex('ad_impressions')
        .select([
          knex.raw('HOUR(created_at) as hour'),
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .where('ad_impressions.ad_id', adId)
        .groupBy(knex.raw('HOUR(created_at)'))
        .orderBy('hour');

      // 地理分析（如果有IP地理位置数据）
      const geographicBreakdown = await knex('ad_impressions')
        .select([
          'country',
          'city',
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .where('ad_impressions.ad_id', adId)
        .whereNotNull('country')
        .groupBy(['country', 'city'])
        .orderBy('impressions', 'desc')
        .limit(20);

      return {
        basic_stats: {
          ...basicStats,
          ctr: parseFloat(ctr.toFixed(2)),
          cpc: parseFloat(cpc.toFixed(2)),
          cpm: parseFloat(cpm.toFixed(2))
        },
        daily_stats: dailyStats.map((day: any) => ({
          ...day,
          ctr: day.impressions > 0 ? parseFloat(((day.clicks / day.impressions) * 100).toFixed(2)) : 0
        })),
        top_pages: topPages.map((page: any) => ({
          ...page,
          ctr: page.impressions > 0 ? parseFloat(((page.clicks / page.impressions) * 100).toFixed(2)) : 0
        })),
        device_breakdown: deviceBreakdown.map((device: any) => ({
          ...device,
          ctr: device.impressions > 0 ? parseFloat(((device.clicks / device.impressions) * 100).toFixed(2)) : 0,
          percentage: 0 // 将在后面计算
        })),
        hourly_performance: hourlyPerformance.map((hour: any) => ({
          ...hour,
          ctr: hour.impressions > 0 ? parseFloat(((hour.clicks / hour.impressions) * 100).toFixed(2)) : 0
        })),
        geographic_breakdown: geographicBreakdown.map(geo => ({
          ...geo,
          ctr: geo.impressions > 0 ? parseFloat(((geo.clicks / geo.impressions) * 100).toFixed(2)) : 0
        }))
      };

    } catch (error) {
      this.logger.error(`获取广告统计失败: ${error.message}`);
      return null;
    }
  }

  async getOverallStatistics(statisticsDto: AdStatisticsDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      let query = knex('advertisements')
        .select([
          knex.raw('COUNT(DISTINCT advertisements.id) as total_ads'),
          knex.raw('COUNT(DISTINCT CASE WHEN advertisements.status = "active" THEN advertisements.id END) as active_ads'),
          knex.raw('SUM(advertisements.current_impressions) as total_impressions'),
          knex.raw('SUM(advertisements.current_clicks) as total_clicks'),
          knex.raw('SUM(advertisements.total_spent) as total_spent')
        ]);

      // 应用过滤条件
      if (statisticsDto.start_date) {
        query = query.where('advertisements.created_at', '>=', statisticsDto.start_date);
      }

      if (statisticsDto.end_date) {
        query = query.where('advertisements.created_at', '<=', statisticsDto.end_date);
      }

      if (statisticsDto.type) {
        query = query.where('advertisements.type', statisticsDto.type);
      }

      if (statisticsDto.position) {
        query = query.where('advertisements.position', statisticsDto.position);
      }

      const overallStats: any = await query.first();

      // 计算总体指标
      const totalCtr = overallStats.total_impressions > 0 ?
        (overallStats.total_clicks / overallStats.total_impressions) * 100 : 0;
      const totalCpc = overallStats.total_clicks > 0 ?
        overallStats.total_spent / overallStats.total_clicks : 0;
      const totalCpm = overallStats.total_impressions > 0 ?
        (overallStats.total_spent / overallStats.total_impressions) * 1000 : 0;

      // 按类型统计
      const typeStats = await knex('advertisements')
        .select([
          'type',
          knex.raw('COUNT(*) as count'),
          knex.raw('SUM(current_impressions) as impressions'),
          knex.raw('SUM(current_clicks) as clicks'),
          knex.raw('SUM(total_spent) as spent')
        ])
        .groupBy('type');

      // 按位置统计
      const positionStats = await knex('advertisements')
        .select([
          'position',
          knex.raw('COUNT(*) as count'),
          knex.raw('SUM(current_impressions) as impressions'),
          knex.raw('SUM(current_clicks) as clicks'),
          knex.raw('SUM(total_spent) as spent')
        ])
        .groupBy('position');

      // 按状态统计
      const statusStats = await knex('advertisements')
        .select([
          'status',
          knex.raw('COUNT(*) as count')
        ])
        .groupBy('status');

      // 趋势数据
      let trendQuery = knex('ad_impressions')
        .select([
          knex.raw(`DATE(ad_impressions.created_at) as date`),
          knex.raw('COUNT(ad_impressions.id) as impressions'),
          knex.raw('COUNT(ad_clicks.id) as clicks'),
          knex.raw('COALESCE(SUM(ad_costs.cost), 0) as spent')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .leftJoin('ad_costs', function() {
          this.on('ad_costs.ad_id', '=', 'ad_impressions.ad_id')
              .andOn(knex.raw('DATE(ad_costs.created_at)') as any, '=', knex.raw('DATE(ad_impressions.created_at)') as any);
        });

      if (statisticsDto.start_date) {
        trendQuery = trendQuery.where('ad_impressions.created_at', '>=', statisticsDto.start_date);
      }

      if (statisticsDto.end_date) {
        trendQuery = trendQuery.where('ad_impressions.created_at', '<=', statisticsDto.end_date);
      }

      const groupBy = statisticsDto.group_by || 'day';
      let dateFormat;
      switch (groupBy) {
        case 'hour':
          dateFormat = 'DATE_FORMAT(ad_impressions.created_at, "%Y-%m-%d %H:00:00")';
          break;
        case 'week':
          dateFormat = 'DATE_FORMAT(ad_impressions.created_at, "%Y-%u")';
          break;
        case 'month':
          dateFormat = 'DATE_FORMAT(ad_impressions.created_at, "%Y-%m")';
          break;
        default:
          dateFormat = 'DATE(ad_impressions.created_at)';
      }

      const trendData = await trendQuery
        .groupBy(knex.raw(dateFormat))
        .orderBy('date')
        .limit(100);

      // 顶级广告表现
      const topPerformingAds = await knex('advertisements')
        .select([
          'id',
          'title',
          'type',
          'position',
          'current_impressions',
          'current_clicks',
          'total_spent',
          knex.raw('CASE WHEN current_impressions > 0 THEN (current_clicks * 100.0 / current_impressions) ELSE 0 END as ctr')
        ])
        .where('status', 'active')
        .orderBy('ctr', 'desc')
        .limit(10);

      return {
        overview: {
          ...overallStats,
          total_ctr: parseFloat(totalCtr.toFixed(2)),
          total_cpc: parseFloat(totalCpc.toFixed(2)),
          total_cpm: parseFloat(totalCpm.toFixed(2))
        },
        type_breakdown: typeStats.map((type: any) => ({
          ...type,
          ctr: type.impressions > 0 ? parseFloat(((type.clicks / type.impressions) * 100).toFixed(2)) : 0
        })),
        position_breakdown: positionStats.map((pos: any) => ({
          ...pos,
          ctr: pos.impressions > 0 ? parseFloat(((pos.clicks / pos.impressions) * 100).toFixed(2)) : 0
        })),
        status_breakdown: statusStats,
        trend_data: trendData.map((trend: any) => ({
          ...trend,
          ctr: trend.impressions > 0 ? parseFloat(((trend.clicks / trend.impressions) * 100).toFixed(2)) : 0
        })),
        top_performing_ads: topPerformingAds.map((ad: any) => ({
          ...ad,
          ctr: parseFloat(ad.ctr)
        }))
      };

    } catch (error) {
      this.logger.error(`获取总体统计失败: ${error.message}`);
      throw error;
    }
  }

  async generateReport(reportOptions: any): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      const { start_date, end_date, ad_ids, format } = reportOptions;

      // 构建基础查询
      let query = knex('advertisements')
        .select([
          'advertisements.id',
          'advertisements.title',
          'advertisements.type',
          'advertisements.position',
          'advertisements.status',
          'advertisements.created_at',
          knex.raw('COUNT(DISTINCT ad_impressions.id) as impressions'),
          knex.raw('COUNT(DISTINCT ad_clicks.id) as clicks'),
          knex.raw('SUM(COALESCE(ad_costs.cost, 0)) as spent')
        ])
        .leftJoin('ad_impressions', 'advertisements.id', 'ad_impressions.ad_id')
        .leftJoin('ad_clicks', 'advertisements.id', 'ad_clicks.ad_id')
        .leftJoin('ad_costs', 'advertisements.id', 'ad_costs.ad_id');

      // 应用过滤条件
      if (start_date) {
        query = query.where('advertisements.created_at', '>=', start_date);
      }

      if (end_date) {
        query = query.where('advertisements.created_at', '<=', end_date);
      }

      if (ad_ids && ad_ids.length > 0) {
        query = query.whereIn('advertisements.id', ad_ids);
      }

      const reportData = await query
        .groupBy([
          'advertisements.id',
          'advertisements.title',
          'advertisements.type',
          'advertisements.position',
          'advertisements.status',
          'advertisements.created_at'
        ])
        .orderBy('impressions', 'desc');

      // 计算汇总数据
      const summary = {
        total_ads: reportData.length,
        total_impressions: reportData.reduce((sum, ad) => sum + parseInt(ad.impressions), 0),
        total_clicks: reportData.reduce((sum, ad) => sum + parseInt(ad.clicks), 0),
        total_spent: reportData.reduce((sum, ad) => sum + parseFloat(ad.spent), 0)
      };

      summary['average_ctr'] = summary.total_impressions > 0 ? 
        (summary.total_clicks / summary.total_impressions) * 100 : 0;
      summary['average_cpc'] = summary.total_clicks > 0 ? 
        summary.total_spent / summary.total_clicks : 0;

      const report = {
        generated_at: new Date(),
        period: { start_date, end_date },
        summary,
        detailed_data: reportData.map(ad => ({
          ...ad,
          ctr: ad.impressions > 0 ? parseFloat(((ad.clicks / ad.impressions) * 100).toFixed(2)) : 0,
          cpc: ad.clicks > 0 ? parseFloat((ad.spent / ad.clicks).toFixed(2)) : 0,
          cpm: ad.impressions > 0 ? parseFloat(((ad.spent / ad.impressions) * 1000).toFixed(2)) : 0
        }))
      };

      // 根据格式返回不同的数据
      if (format === 'csv') {
        return this.convertToCSV(report);
      } else if (format === 'excel') {
        return this.convertToExcel(report);
      } else {
        return report;
      }

    } catch (error) {
      this.logger.error(`生成报告失败: ${error.message}`);
      throw error;
    }
  }

  private convertToCSV(report: any): string {
    const headers = ['ID', '标题', '类型', '位置', '状态', '展示次数', '点击次数', '花费', 'CTR(%)', 'CPC', 'CPM'];
    const rows = report.detailed_data.map(ad => [
      ad.id,
      ad.title,
      ad.type,
      ad.position,
      ad.status,
      ad.impressions,
      ad.clicks,
      ad.spent,
      ad.ctr,
      ad.cpc,
      ad.cpm
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  private convertToExcel(report: any): any {
    // 这里可以使用 xlsx 库来生成 Excel 文件
    // 为了简化，返回结构化数据
    return {
      sheets: [
        {
          name: '广告报告',
          data: report.detailed_data
        },
        {
          name: '汇总',
          data: [report.summary]
        }
      ]
    };
  }

  async getRealtimeMetrics(): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      // 实时指标
      const realtimeStats = await knex('ad_impressions')
        .select([
          knex.raw('COUNT(ad_impressions.id) as impressions_last_hour'),
          knex.raw('COUNT(ad_clicks.id) as clicks_last_hour'),
          knex.raw('COUNT(DISTINCT ad_impressions.user_id) as unique_users_last_hour')
        ])
        .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
        .where('ad_impressions.created_at', '>=', oneHourAgo)
        .first();

      // 活跃广告数
      const activeAds = await knex('advertisements')
        .where('status', 'active')
        .count('id as count')
        .first();

      // 最近活动
      const recentActivity = await knex('ad_impressions')
        .select([
          'ad_impressions.created_at',
          'advertisements.title',
          'ad_impressions.page_url'
        ])
        .join('advertisements', 'ad_impressions.ad_id', 'advertisements.id')
        .orderBy('ad_impressions.created_at', 'desc')
        .limit(10);

      return {
        realtime_stats: realtimeStats,
        active_ads_count: toNumber((activeAds as any).count),
        recent_activity: recentActivity
      };

    } catch (error) {
      this.logger.error(`获取实时指标失败: ${error.message}`);
      throw error;
    }
  }
}
