"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AdAnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdAnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const type_helpers_1 = require("../utils/type-helpers");
let AdAnalyticsService = AdAnalyticsService_1 = class AdAnalyticsService {
    constructor(databaseService) {
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(AdAnalyticsService_1.name);
    }
    async getAdStatistics(adId) {
        const knex = this.databaseService.getKnex();
        try {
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
            const ctr = basicStats.current_impressions > 0 ?
                (basicStats.current_clicks / basicStats.current_impressions) * 100 : 0;
            const cpc = basicStats.current_clicks > 0 ?
                basicStats.total_spent / basicStats.current_clicks : 0;
            const cpm = basicStats.current_impressions > 0 ?
                (basicStats.total_spent / basicStats.current_impressions) * 1000 : 0;
            const dailyStats = await knex('ad_impressions')
                .select([
                knex.raw('DATE(ad_impressions.created_at) as date'),
                knex.raw('COUNT(ad_impressions.id) as impressions'),
                knex.raw('COUNT(ad_clicks.id) as clicks'),
                knex.raw('COALESCE(SUM(ad_costs.cost), 0) as spent')
            ])
                .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
                .leftJoin('ad_costs', function () {
                this.on('ad_costs.ad_id', '=', 'ad_impressions.ad_id')
                    .andOn(knex.raw('DATE(ad_costs.created_at)'), '=', knex.raw('DATE(ad_impressions.created_at)'));
            })
                .where('ad_impressions.ad_id', adId)
                .groupBy(knex.raw('DATE(ad_impressions.created_at)'))
                .orderBy('date', 'desc')
                .limit(30);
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
                daily_stats: dailyStats.map((day) => ({
                    ...day,
                    ctr: day.impressions > 0 ? parseFloat(((day.clicks / day.impressions) * 100).toFixed(2)) : 0
                })),
                top_pages: topPages.map((page) => ({
                    ...page,
                    ctr: page.impressions > 0 ? parseFloat(((page.clicks / page.impressions) * 100).toFixed(2)) : 0
                })),
                device_breakdown: deviceBreakdown.map((device) => ({
                    ...device,
                    ctr: device.impressions > 0 ? parseFloat(((device.clicks / device.impressions) * 100).toFixed(2)) : 0,
                    percentage: 0
                })),
                hourly_performance: hourlyPerformance.map((hour) => ({
                    ...hour,
                    ctr: hour.impressions > 0 ? parseFloat(((hour.clicks / hour.impressions) * 100).toFixed(2)) : 0
                })),
                geographic_breakdown: geographicBreakdown.map(geo => ({
                    ...geo,
                    ctr: geo.impressions > 0 ? parseFloat(((geo.clicks / geo.impressions) * 100).toFixed(2)) : 0
                }))
            };
        }
        catch (error) {
            this.logger.error(`获取广告统计失败: ${error.message}`);
            return null;
        }
    }
    async getOverallStatistics(statisticsDto) {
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
            const overallStats = await query.first();
            const totalCtr = overallStats.total_impressions > 0 ?
                (overallStats.total_clicks / overallStats.total_impressions) * 100 : 0;
            const totalCpc = overallStats.total_clicks > 0 ?
                overallStats.total_spent / overallStats.total_clicks : 0;
            const totalCpm = overallStats.total_impressions > 0 ?
                (overallStats.total_spent / overallStats.total_impressions) * 1000 : 0;
            const typeStats = await knex('advertisements')
                .select([
                'type',
                knex.raw('COUNT(*) as count'),
                knex.raw('SUM(current_impressions) as impressions'),
                knex.raw('SUM(current_clicks) as clicks'),
                knex.raw('SUM(total_spent) as spent')
            ])
                .groupBy('type');
            const positionStats = await knex('advertisements')
                .select([
                'position',
                knex.raw('COUNT(*) as count'),
                knex.raw('SUM(current_impressions) as impressions'),
                knex.raw('SUM(current_clicks) as clicks'),
                knex.raw('SUM(total_spent) as spent')
            ])
                .groupBy('position');
            const statusStats = await knex('advertisements')
                .select([
                'status',
                knex.raw('COUNT(*) as count')
            ])
                .groupBy('status');
            let trendQuery = knex('ad_impressions')
                .select([
                knex.raw(`DATE(ad_impressions.created_at) as date`),
                knex.raw('COUNT(ad_impressions.id) as impressions'),
                knex.raw('COUNT(ad_clicks.id) as clicks'),
                knex.raw('COALESCE(SUM(ad_costs.cost), 0) as spent')
            ])
                .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
                .leftJoin('ad_costs', function () {
                this.on('ad_costs.ad_id', '=', 'ad_impressions.ad_id')
                    .andOn(knex.raw('DATE(ad_costs.created_at)'), '=', knex.raw('DATE(ad_impressions.created_at)'));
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
                type_breakdown: typeStats.map((type) => ({
                    ...type,
                    ctr: type.impressions > 0 ? parseFloat(((type.clicks / type.impressions) * 100).toFixed(2)) : 0
                })),
                position_breakdown: positionStats.map((pos) => ({
                    ...pos,
                    ctr: pos.impressions > 0 ? parseFloat(((pos.clicks / pos.impressions) * 100).toFixed(2)) : 0
                })),
                status_breakdown: statusStats,
                trend_data: trendData.map((trend) => ({
                    ...trend,
                    ctr: trend.impressions > 0 ? parseFloat(((trend.clicks / trend.impressions) * 100).toFixed(2)) : 0
                })),
                top_performing_ads: topPerformingAds.map((ad) => ({
                    ...ad,
                    ctr: parseFloat(ad.ctr)
                }))
            };
        }
        catch (error) {
            this.logger.error(`获取总体统计失败: ${error.message}`);
            throw error;
        }
    }
    async generateReport(reportOptions) {
        const knex = this.databaseService.getKnex();
        try {
            const { start_date, end_date, ad_ids, format } = reportOptions;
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
            if (format === 'csv') {
                return this.convertToCSV(report);
            }
            else if (format === 'excel') {
                return this.convertToExcel(report);
            }
            else {
                return report;
            }
        }
        catch (error) {
            this.logger.error(`生成报告失败: ${error.message}`);
            throw error;
        }
    }
    convertToCSV(report) {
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
    convertToExcel(report) {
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
    async getRealtimeMetrics() {
        const knex = this.databaseService.getKnex();
        try {
            const now = new Date();
            const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
            const realtimeStats = await knex('ad_impressions')
                .select([
                knex.raw('COUNT(ad_impressions.id) as impressions_last_hour'),
                knex.raw('COUNT(ad_clicks.id) as clicks_last_hour'),
                knex.raw('COUNT(DISTINCT ad_impressions.user_id) as unique_users_last_hour')
            ])
                .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
                .where('ad_impressions.created_at', '>=', oneHourAgo)
                .first();
            const activeAds = await knex('advertisements')
                .where('status', 'active')
                .count('id as count')
                .first();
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
                active_ads_count: (0, type_helpers_1.toNumber)(activeAds.count),
                recent_activity: recentActivity
            };
        }
        catch (error) {
            this.logger.error(`获取实时指标失败: ${error.message}`);
            throw error;
        }
    }
};
exports.AdAnalyticsService = AdAnalyticsService;
exports.AdAnalyticsService = AdAnalyticsService = AdAnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], AdAnalyticsService);
//# sourceMappingURL=ad-analytics.service.js.map