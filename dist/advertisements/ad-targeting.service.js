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
var AdTargetingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdTargetingService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const type_helpers_1 = require("../utils/type-helpers");
let AdTargetingService = AdTargetingService_1 = class AdTargetingService {
    constructor(databaseService) {
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(AdTargetingService_1.name);
    }
    async applyTargeting(query, targetingOptions) {
        const { user_id, user_type, user_level, page_url } = targetingOptions;
        if (!user_id) {
            return query.where('target_type', 'all_users');
        }
        const knex = this.databaseService.getKnex();
        try {
            const user = await knex('users').where('id', user_id).first();
            if (!user) {
                return query.where('target_type', 'all_users');
            }
            query = query.where(function () {
                this.where('target_type', 'all_users')
                    .orWhere('target_type', 'registered_users');
                if (user.is_vip || user.level === 'vip') {
                    this.orWhere('target_type', 'vip_users');
                }
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                if (new Date(user.created_at) > sevenDaysAgo) {
                    this.orWhere('target_type', 'new_users');
                }
                this.orWhere('target_type', 'custom');
            });
            if (user.level) {
                query = query.where(function () {
                    this.whereNull('target_user_levels')
                        .orWhere('target_user_levels', 'like', `%"${user.level}"%`);
                });
            }
            query = await this.applyBehavioralTargeting(query, user);
            query = await this.applyGeographicTargeting(query, user);
            query = await this.applyTimeTargeting(query);
            return query;
        }
        catch (error) {
            this.logger.error(`应用广告定位失败: ${error.message}`);
            return query.where('target_type', 'all_users');
        }
    }
    async applyBehavioralTargeting(query, user) {
        const knex = this.databaseService.getKnex();
        try {
            const userBehavior = await this.getUserBehaviorProfile(user.id);
            if (userBehavior.activity_level === 'high') {
                query = query.where(function () {
                    this.whereNull('behavioral_targeting')
                        .orWhere('behavioral_targeting', 'like', '%"high_activity"%');
                });
            }
            if (userBehavior.spending_level === 'high') {
                query = query.where(function () {
                    this.whereNull('behavioral_targeting')
                        .orWhere('behavioral_targeting', 'like', '%"high_spender"%');
                });
            }
            if (userBehavior.usage_frequency === 'daily') {
                query = query.where(function () {
                    this.whereNull('behavioral_targeting')
                        .orWhere('behavioral_targeting', 'like', '%"daily_user"%');
                });
            }
            return query;
        }
        catch (error) {
            this.logger.error(`应用行为定位失败: ${error.message}`);
            return query;
        }
    }
    async applyGeographicTargeting(query, user) {
        try {
            if (user.country || user.city) {
                query = query.where(function () {
                    this.whereNull('geographic_targeting');
                    if (user.country) {
                        this.orWhere('geographic_targeting', 'like', `%"${user.country}"%`);
                    }
                    if (user.city) {
                        this.orWhere('geographic_targeting', 'like', `%"${user.city}"%`);
                    }
                });
            }
            return query;
        }
        catch (error) {
            this.logger.error(`应用地理定位失败: ${error.message}`);
            return query;
        }
    }
    async applyTimeTargeting(query) {
        try {
            const now = new Date();
            const hour = now.getHours();
            const dayOfWeek = now.getDay();
            query = query.where(function () {
                this.whereNull('time_targeting')
                    .orWhere('time_targeting', 'like', `%"hour_${hour}"%`)
                    .orWhere('time_targeting', 'like', `%"day_${dayOfWeek}"%`);
            });
            return query;
        }
        catch (error) {
            this.logger.error(`应用时间定位失败: ${error.message}`);
            return query;
        }
    }
    async getUserBehaviorProfile(userId) {
        const knex = this.databaseService.getKnex();
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const loginCount = await knex('user_login_logs')
                .where('user_id', userId)
                .where('created_at', '>=', thirtyDaysAgo)
                .count('id as count')
                .first();
            const totalSpent = await knex('wallet_transactions')
                .where('user_id', userId)
                .where('type', 'expense')
                .where('created_at', '>=', thirtyDaysAgo)
                .sum('amount as total')
                .first();
            const uniqueDays = await knex('user_login_logs')
                .where('user_id', userId)
                .where('created_at', '>=', thirtyDaysAgo)
                .countDistinct(knex.raw('DATE(created_at)'))
                .first();
            const activityLevel = (0, type_helpers_1.toNumber)(loginCount.count) > 20 ? 'high' :
                (0, type_helpers_1.toNumber)(loginCount.count) > 10 ? 'medium' : 'low';
            const spendingLevel = parseFloat(totalSpent.total || 0) > 100 ? 'high' :
                parseFloat(totalSpent.total || 0) > 50 ? 'medium' : 'low';
            const usageFrequency = (0, type_helpers_1.toNumber)(uniqueDays.count) > 20 ? 'daily' :
                (0, type_helpers_1.toNumber)(uniqueDays.count) > 10 ? 'weekly' : 'occasional';
            return {
                activity_level: activityLevel,
                spending_level: spendingLevel,
                usage_frequency: usageFrequency,
                login_count: (0, type_helpers_1.toNumber)(loginCount.count),
                total_spent: parseFloat(totalSpent.total || 0),
                active_days: (0, type_helpers_1.toNumber)(uniqueDays.count)
            };
        }
        catch (error) {
            this.logger.error(`获取用户行为档案失败: ${error.message}`);
            return {
                activity_level: 'low',
                spending_level: 'low',
                usage_frequency: 'occasional',
                login_count: 0,
                total_spent: 0,
                active_days: 0
            };
        }
    }
    async getTargetingRecommendations(adId) {
        const knex = this.databaseService.getKnex();
        try {
            const ad = await knex('advertisements').where('id', adId).first();
            if (!ad) {
                return { recommendations: [] };
            }
            const performance = await knex('ad_impressions')
                .select([
                knex.raw('COUNT(*) as impressions'),
                knex.raw('COUNT(DISTINCT user_id) as unique_users')
            ])
                .where('ad_id', adId)
                .first();
            const clicks = await knex('ad_clicks')
                .where('ad_id', adId)
                .count('id as count')
                .first();
            const ctr = performance.impressions > 0 ?
                ((0, type_helpers_1.toNumber)(clicks.count) / (0, type_helpers_1.toNumber)(performance.impressions)) * 100 : 0;
            const recommendations = [];
            if (ctr < 1) {
                recommendations.push({
                    type: 'targeting',
                    priority: 'high',
                    suggestion: '点击率较低，建议优化目标定位',
                    details: '考虑缩小目标受众范围，专注于高价值用户群体'
                });
            }
            if (performance.unique_users < performance.impressions * 0.5) {
                recommendations.push({
                    type: 'frequency',
                    priority: 'medium',
                    suggestion: '用户重复展示率高，建议设置频次限制',
                    details: '避免对同一用户过度展示，可能导致广告疲劳'
                });
            }
            const hourlyPerformance = await knex('ad_impressions')
                .select([
                knex.raw('HOUR(created_at) as hour'),
                knex.raw('COUNT(*) as impressions')
            ])
                .where('ad_id', adId)
                .groupBy(knex.raw('HOUR(created_at)'))
                .orderBy('impressions', 'desc')
                .limit(3);
            if (hourlyPerformance.length > 0) {
                const bestHours = hourlyPerformance.map((h) => h.hour).join(', ');
                recommendations.push({
                    type: 'timing',
                    priority: 'medium',
                    suggestion: `最佳展示时段: ${bestHours}时`,
                    details: '建议在这些时段增加广告投放'
                });
            }
            return {
                current_performance: {
                    impressions: (0, type_helpers_1.toNumber)(performance.impressions),
                    unique_users: (0, type_helpers_1.toNumber)(performance.unique_users),
                    clicks: (0, type_helpers_1.toNumber)(clicks.count),
                    ctr: parseFloat(ctr.toFixed(2))
                },
                recommendations
            };
        }
        catch (error) {
            this.logger.error(`获取定位建议失败: ${error.message}`);
            return { recommendations: [] };
        }
    }
    async optimizeTargeting(adId) {
        const knex = this.databaseService.getKnex();
        try {
            const ad = await knex('advertisements').where('id', adId).first();
            if (!ad) {
                throw new Error('广告不存在');
            }
            const performanceData = await this.analyzeAdPerformance(adId);
            const optimizations = await this.generateOptimizations(performanceData);
            if (ad.auto_optimize) {
                await this.applyOptimizations(adId, optimizations);
            }
            return {
                current_targeting: {
                    target_type: ad.target_type,
                    target_user_levels: ad.target_user_levels ? JSON.parse(ad.target_user_levels) : null,
                    target_pages: ad.target_pages ? JSON.parse(ad.target_pages) : null
                },
                performance_analysis: performanceData,
                optimizations,
                auto_applied: ad.auto_optimize || false
            };
        }
        catch (error) {
            this.logger.error(`优化定位失败: ${error.message}`);
            throw error;
        }
    }
    async analyzeAdPerformance(adId) {
        const knex = this.databaseService.getKnex();
        const userLevelPerformance = await knex('ad_impressions')
            .select([
            'users.level',
            knex.raw('COUNT(ad_impressions.id) as impressions'),
            knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
            .leftJoin('users', 'ad_impressions.user_id', 'users.id')
            .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
            .where('ad_impressions.ad_id', adId)
            .groupBy('users.level');
        const pagePerformance = await knex('ad_impressions')
            .select([
            'page_url',
            knex.raw('COUNT(ad_impressions.id) as impressions'),
            knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
            .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
            .where('ad_impressions.ad_id', adId)
            .groupBy('page_url')
            .orderBy('impressions', 'desc');
        const timePerformance = await knex('ad_impressions')
            .select([
            knex.raw('HOUR(created_at) as hour'),
            knex.raw('COUNT(ad_impressions.id) as impressions'),
            knex.raw('COUNT(ad_clicks.id) as clicks')
        ])
            .leftJoin('ad_clicks', 'ad_impressions.id', 'ad_clicks.impression_id')
            .where('ad_impressions.ad_id', adId)
            .groupBy(knex.raw('HOUR(created_at)'));
        return {
            user_level_performance: userLevelPerformance,
            page_performance: pagePerformance,
            time_performance: timePerformance
        };
    }
    async generateOptimizations(performanceData) {
        const optimizations = [];
        if (performanceData.user_level_performance.length > 0) {
            const bestPerformingLevels = performanceData.user_level_performance
                .filter(level => level.impressions > 0)
                .map(level => ({
                ...level,
                ctr: (level.clicks / level.impressions) * 100
            }))
                .sort((a, b) => b.ctr - a.ctr)
                .slice(0, 3);
            if (bestPerformingLevels.length > 0) {
                optimizations.push({
                    type: 'user_targeting',
                    action: 'focus_on_levels',
                    data: bestPerformingLevels.map(level => level.level),
                    reason: '这些用户等级的点击率最高'
                });
            }
        }
        if (performanceData.page_performance.length > 0) {
            const bestPerformingPages = performanceData.page_performance
                .filter(page => page.impressions > 10)
                .map(page => ({
                ...page,
                ctr: (page.clicks / page.impressions) * 100
            }))
                .sort((a, b) => b.ctr - a.ctr)
                .slice(0, 5);
            if (bestPerformingPages.length > 0) {
                optimizations.push({
                    type: 'page_targeting',
                    action: 'focus_on_pages',
                    data: bestPerformingPages.map(page => page.page_url),
                    reason: '这些页面的转化效果最好'
                });
            }
        }
        if (performanceData.time_performance.length > 0) {
            const bestPerformingHours = performanceData.time_performance
                .filter(hour => hour.impressions > 5)
                .map(hour => ({
                ...hour,
                ctr: (hour.clicks / hour.impressions) * 100
            }))
                .sort((a, b) => b.ctr - a.ctr)
                .slice(0, 6);
            if (bestPerformingHours.length > 0) {
                optimizations.push({
                    type: 'time_targeting',
                    action: 'focus_on_hours',
                    data: bestPerformingHours.map(hour => hour.hour),
                    reason: '这些时段的用户参与度最高'
                });
            }
        }
        return optimizations;
    }
    async applyOptimizations(adId, optimizations) {
        const knex = this.databaseService.getKnex();
        for (const optimization of optimizations) {
            try {
                switch (optimization.type) {
                    case 'user_targeting':
                        await knex('advertisements')
                            .where('id', adId)
                            .update({
                            target_user_levels: JSON.stringify(optimization.data)
                        });
                        break;
                    case 'page_targeting':
                        await knex('advertisements')
                            .where('id', adId)
                            .update({
                            target_pages: JSON.stringify(optimization.data)
                        });
                        break;
                    case 'time_targeting':
                        break;
                }
            }
            catch (error) {
                this.logger.error(`应用优化失败: ${error.message}`);
            }
        }
    }
};
exports.AdTargetingService = AdTargetingService;
exports.AdTargetingService = AdTargetingService = AdTargetingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], AdTargetingService);
//# sourceMappingURL=ad-targeting.service.js.map