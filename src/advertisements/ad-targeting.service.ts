import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { toNumber, firstOrDefault } from '../utils/type-helpers';

@Injectable()
export class AdTargetingService {
  private readonly logger = new Logger(AdTargetingService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async applyTargeting(query: any, targetingOptions: any): Promise<any> {
    const { user_id, user_type, user_level, page_url } = targetingOptions;

    if (!user_id) {
      // 未登录用户，只显示面向所有用户的广告
      return query.where('target_type', 'all_users');
    }

    const knex = this.databaseService.getKnex();

    try {
      // 获取用户信息
      const user = await knex('users').where('id', user_id).first();
      if (!user) {
        return query.where('target_type', 'all_users');
      }

      // 应用用户类型定位
      query = query.where(function() {
        this.where('target_type', 'all_users')
            .orWhere('target_type', 'registered_users');

        // VIP用户定位
        if (user.is_vip || user.level === 'vip') {
          this.orWhere('target_type', 'vip_users');
        }

        // 新用户定位（注册7天内）
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        if (new Date(user.created_at) > sevenDaysAgo) {
          this.orWhere('target_type', 'new_users');
        }

        // 自定义定位
        this.orWhere('target_type', 'custom');
      });

      // 应用用户等级定位
      if (user.level) {
        query = query.where(function() {
          this.whereNull('target_user_levels')
              .orWhere('target_user_levels', 'like', `%"${user.level}"%`);
        });
      }

      // 应用行为定位
      query = await this.applyBehavioralTargeting(query, user);

      // 应用地理定位
      query = await this.applyGeographicTargeting(query, user);

      // 应用时间定位
      query = await this.applyTimeTargeting(query);

      return query;

    } catch (error) {
      this.logger.error(`应用广告定位失败: ${error.message}`);
      return query.where('target_type', 'all_users');
    }
  }

  private async applyBehavioralTargeting(query: any, user: any): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 获取用户行为数据
      const userBehavior = await this.getUserBehaviorProfile(user.id);

      // 根据用户活跃度定位
      if (userBehavior.activity_level === 'high') {
        query = query.where(function() {
          this.whereNull('behavioral_targeting')
              .orWhere('behavioral_targeting', 'like', '%"high_activity"%');
        });
      }

      // 根据消费行为定位
      if (userBehavior.spending_level === 'high') {
        query = query.where(function() {
          this.whereNull('behavioral_targeting')
              .orWhere('behavioral_targeting', 'like', '%"high_spender"%');
        });
      }

      // 根据使用频率定位
      if (userBehavior.usage_frequency === 'daily') {
        query = query.where(function() {
          this.whereNull('behavioral_targeting')
              .orWhere('behavioral_targeting', 'like', '%"daily_user"%');
        });
      }

      return query;

    } catch (error) {
      this.logger.error(`应用行为定位失败: ${error.message}`);
      return query;
    }
  }

  private async applyGeographicTargeting(query: any, user: any): Promise<any> {
    try {
      // 如果用户有地理位置信息
      if (user.country || user.city) {
        query = query.where(function() {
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

    } catch (error) {
      this.logger.error(`应用地理定位失败: ${error.message}`);
      return query;
    }
  }

  private async applyTimeTargeting(query: any): Promise<any> {
    try {
      const now = new Date();
      const hour = now.getHours();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.

      // 应用时间段定位
      query = query.where(function() {
        this.whereNull('time_targeting')
            .orWhere('time_targeting', 'like', `%"hour_${hour}"%`)
            .orWhere('time_targeting', 'like', `%"day_${dayOfWeek}"%`);
      });

      return query;

    } catch (error) {
      this.logger.error(`应用时间定位失败: ${error.message}`);
      return query;
    }
  }

  private async getUserBehaviorProfile(userId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 计算用户活跃度
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const loginCount = await knex('user_login_logs')
        .where('user_id', userId)
        .where('created_at', '>=', thirtyDaysAgo)
        .count('id as count')
        .first();

      // 计算消费水平
      const totalSpent = await knex('wallet_transactions')
        .where('user_id', userId)
        .where('type', 'expense')
        .where('created_at', '>=', thirtyDaysAgo)
        .sum('amount as total')
        .first();

      // 计算使用频率
      const uniqueDays = await knex('user_login_logs')
        .where('user_id', userId)
        .where('created_at', '>=', thirtyDaysAgo)
        .countDistinct(knex.raw('DATE(created_at)'))
        .first();

      const activityLevel = toNumber((loginCount as any).count) > 20 ? 'high' :
                           toNumber((loginCount as any).count) > 10 ? 'medium' : 'low';

      const spendingLevel = parseFloat((totalSpent as any).total || 0) > 100 ? 'high' :
                           parseFloat((totalSpent as any).total || 0) > 50 ? 'medium' : 'low';

      const usageFrequency = toNumber((uniqueDays as any).count) > 20 ? 'daily' :
                            toNumber((uniqueDays as any).count) > 10 ? 'weekly' : 'occasional';

      return {
        activity_level: activityLevel,
        spending_level: spendingLevel,
        usage_frequency: usageFrequency,
        login_count: toNumber((loginCount as any).count),
        total_spent: parseFloat((totalSpent as any).total || 0),
        active_days: toNumber((uniqueDays as any).count)
      };

    } catch (error) {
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

  async getTargetingRecommendations(adId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 获取广告信息
      const ad = await knex('advertisements').where('id', adId).first();
      if (!ad) {
        return { recommendations: [] };
      }

      // 分析当前表现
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

      const ctr = (performance as any).impressions > 0 ?
        (toNumber((clicks as any).count) / toNumber((performance as any).impressions)) * 100 : 0;

      // 生成建议
      const recommendations = [];

      if (ctr < 1) {
        recommendations.push({
          type: 'targeting',
          priority: 'high',
          suggestion: '点击率较低，建议优化目标定位',
          details: '考虑缩小目标受众范围，专注于高价值用户群体'
        });
      }

      if ((performance as any).unique_users < (performance as any).impressions * 0.5) {
        recommendations.push({
          type: 'frequency',
          priority: 'medium',
          suggestion: '用户重复展示率高，建议设置频次限制',
          details: '避免对同一用户过度展示，可能导致广告疲劳'
        });
      }

      // 分析最佳表现时段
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
        const bestHours = hourlyPerformance.map((h: any) => h.hour).join(', ');
        recommendations.push({
          type: 'timing',
          priority: 'medium',
          suggestion: `最佳展示时段: ${bestHours}时`,
          details: '建议在这些时段增加广告投放'
        });
      }

      return {
        current_performance: {
          impressions: toNumber((performance as any).impressions),
          unique_users: toNumber((performance as any).unique_users),
          clicks: toNumber((clicks as any).count),
          ctr: parseFloat(ctr.toFixed(2))
        },
        recommendations
      };

    } catch (error) {
      this.logger.error(`获取定位建议失败: ${error.message}`);
      return { recommendations: [] };
    }
  }

  async optimizeTargeting(adId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 获取广告当前定位设置
      const ad = await knex('advertisements').where('id', adId).first();
      if (!ad) {
        throw new Error('广告不存在');
      }

      // 分析表现数据
      const performanceData = await this.analyzeAdPerformance(adId);

      // 生成优化建议
      const optimizations = await this.generateOptimizations(performanceData);

      // 应用自动优化（如果启用）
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

    } catch (error) {
      this.logger.error(`优化定位失败: ${error.message}`);
      throw error;
    }
  }

  private async analyzeAdPerformance(adId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    // 分析用户群体表现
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

    // 分析页面表现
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

    // 分析时间表现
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

  private async generateOptimizations(performanceData: any): Promise<any> {
    const optimizations = [];

    // 分析用户等级表现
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

    // 分析页面表现
    if (performanceData.page_performance.length > 0) {
      const bestPerformingPages = performanceData.page_performance
        .filter(page => page.impressions > 10) // 至少10次展示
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

    // 分析时间表现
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

  private async applyOptimizations(adId: number, optimizations: any[]): Promise<void> {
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
            // 这里可以添加时间定位的逻辑
            break;
        }
      } catch (error) {
        this.logger.error(`应用优化失败: ${error.message}`);
      }
    }
  }
}
