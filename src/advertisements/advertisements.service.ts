import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
  CreateAdvertisementDto,
  UpdateAdvertisementDto,
  AdFilterDto,
  AdImpressionDto,
  AdClickDto,
  AdStatisticsDto,
  AdPlacementDto,
  BulkAdActionDto
} from './dto/advertisement.dto';
import { AdTargetingService } from './ad-targeting.service';
import { AdAnalyticsService } from './ad-analytics.service';
import { toNumber } from '../utils/type-helpers';

@Injectable()
export class AdvertisementsService {
  private readonly logger = new Logger(AdvertisementsService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly adTargetingService: AdTargetingService,
    private readonly adAnalyticsService: AdAnalyticsService,
  ) {}

  async create(createAdDto: CreateAdvertisementDto, createdBy: number): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      // 验证广告位置是否冲突
      if (createAdDto.position && createAdDto.priority) {
        const conflictingAd = await trx('advertisements')
          .where('position', createAdDto.position)
          .where('priority', createAdDto.priority)
          .where('status', 'active')
          .first();

        if (conflictingAd) {
          throw new BadRequestException(`位置 ${createAdDto.position} 的优先级 ${createAdDto.priority} 已被占用`);
        }
      }

      // 创建广告
      const [adId] = await trx('advertisements').insert({
        title: createAdDto.title,
        description: createAdDto.description,
        type: createAdDto.type,
        position: createAdDto.position,
        content: createAdDto.content,
        image_url: createAdDto.image_url,
        video_url: createAdDto.video_url,
        target_url: createAdDto.target_url,
        width: createAdDto.width,
        height: createAdDto.height,
        start_date: createAdDto.start_date,
        end_date: createAdDto.end_date,
        priority: createAdDto.priority || 0,
        weight: createAdDto.weight || 1,
        target_type: createAdDto.target_type || 'all_users',
        target_user_levels: createAdDto.target_user_levels ? JSON.stringify(createAdDto.target_user_levels) : null,
        target_pages: createAdDto.target_pages ? JSON.stringify(createAdDto.target_pages) : null,
        max_impressions: createAdDto.max_impressions,
        max_clicks: createAdDto.max_clicks,
        daily_budget: createAdDto.daily_budget,
        is_responsive: createAdDto.is_responsive || false,
        show_close_button: createAdDto.show_close_button || false,
        auto_close_seconds: createAdDto.auto_close_seconds,
        custom_css: createAdDto.custom_css,
        custom_js: createAdDto.custom_js,
        tags: createAdDto.tags ? JSON.stringify(createAdDto.tags) : null,
        created_by: createdBy,
        status: 'draft'
      });

      await trx.commit();

      return {
        ad_id: adId,
        status: 'created'
      };

    } catch (error) {
      await trx.rollback();
      this.logger.error(`创建广告失败: ${error.message}`);
      throw error;
    }
  }

  async findAll(filterDto: AdFilterDto): Promise<any> {
    const knex = this.databaseService.getKnex();
    
    let query = knex('advertisements')
      .select([
        'advertisements.*',
        'users.email as creator_email',
        knex.raw('COUNT(DISTINCT ad_impressions.id) as total_impressions'),
        knex.raw('COUNT(DISTINCT ad_clicks.id) as total_clicks'),
        knex.raw('CASE WHEN COUNT(DISTINCT ad_impressions.id) > 0 THEN (COUNT(DISTINCT ad_clicks.id) * 100.0 / COUNT(DISTINCT ad_impressions.id)) ELSE 0 END as ctr')
      ])
      .leftJoin('users', 'advertisements.created_by', 'users.id')
      .leftJoin('ad_impressions', 'advertisements.id', 'ad_impressions.ad_id')
      .leftJoin('ad_clicks', 'advertisements.id', 'ad_clicks.ad_id')
      .groupBy([
        'advertisements.id',
        'advertisements.title',
        'advertisements.description',
        'advertisements.type',
        'advertisements.status',
        'advertisements.position',
        'advertisements.priority',
        'advertisements.created_at',
        'users.email'
      ]);

    // 应用过滤条件
    if (filterDto.status) {
      query = query.where('advertisements.status', filterDto.status);
    }

    if (filterDto.type) {
      query = query.where('advertisements.type', filterDto.type);
    }

    if (filterDto.position) {
      query = query.where('advertisements.position', filterDto.position);
    }

    if (filterDto.target_type) {
      query = query.where('advertisements.target_type', filterDto.target_type);
    }

    if (filterDto.search) {
      query = query.where(function() {
        this.where('advertisements.title', 'like', `%${filterDto.search}%`)
            .orWhere('advertisements.description', 'like', `%${filterDto.search}%`);
      });
    }

    if (filterDto.start_date) {
      query = query.where('advertisements.created_at', '>=', filterDto.start_date);
    }

    if (filterDto.end_date) {
      query = query.where('advertisements.created_at', '<=', filterDto.end_date);
    }

    if (filterDto.tags && filterDto.tags.length > 0) {
      query = query.where(function() {
        filterDto.tags.forEach(tag => {
          this.orWhere('advertisements.tags', 'like', `%"${tag}"%`);
        });
      });
    }

    // 分页
    const page = filterDto.page || 1;
    const limit = filterDto.limit || 20;
    const offset = (page - 1) * limit;

    const totalQuery = query.clone().clearSelect().clearGroup().count('advertisements.id as total');
    const [{ total }] = await totalQuery;

    const ads = await query
      .orderBy('advertisements.priority', 'desc')
      .orderBy('advertisements.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      advertisements: ads.map(ad => ({
        ...ad,
        target_user_levels: ad.target_user_levels ? JSON.parse(ad.target_user_levels) : null,
        target_pages: ad.target_pages ? JSON.parse(ad.target_pages) : null,
        tags: ad.tags ? JSON.parse(ad.tags) : null,
        ctr: parseFloat(ad.ctr || 0).toFixed(2)
      })),
      pagination: {
        page,
        limit,
        total: toNumber(total),
        pages: Math.ceil(toNumber(total) / limit)
      }
    };
  }

  async findOne(id: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    const ad = await knex('advertisements')
      .select([
        'advertisements.*',
        'users.email as creator_email'
      ])
      .leftJoin('users', 'advertisements.created_by', 'users.id')
      .where('advertisements.id', id)
      .first();

    if (!ad) {
      throw new NotFoundException(`广告 ${id} 不存在`);
    }

    // 获取统计数据
    const stats = await this.adAnalyticsService.getAdStatistics(id);

    return {
      ...ad,
      target_user_levels: ad.target_user_levels ? JSON.parse(ad.target_user_levels) : null,
      target_pages: ad.target_pages ? JSON.parse(ad.target_pages) : null,
      tags: ad.tags ? JSON.parse(ad.tags) : null,
      statistics: stats
    };
  }

  async update(id: number, updateAdDto: UpdateAdvertisementDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    const ad = await knex('advertisements').where('id', id).first();
    if (!ad) {
      throw new NotFoundException(`广告 ${id} 不存在`);
    }

    const updateData: any = { ...updateAdDto };

    // 处理JSON字段
    if (updateAdDto.target_user_levels) {
      updateData.target_user_levels = JSON.stringify(updateAdDto.target_user_levels);
    }

    if (updateAdDto.target_pages) {
      updateData.target_pages = JSON.stringify(updateAdDto.target_pages);
    }

    if (updateAdDto.tags) {
      updateData.tags = JSON.stringify(updateAdDto.tags);
    }

    // 检查位置优先级冲突
    if (updateAdDto.position && updateAdDto.priority) {
      const conflictingAd = await knex('advertisements')
        .where('position', updateAdDto.position)
        .where('priority', updateAdDto.priority)
        .where('status', 'active')
        .where('id', '!=', id)
        .first();

      if (conflictingAd) {
        throw new BadRequestException(`位置 ${updateAdDto.position} 的优先级 ${updateAdDto.priority} 已被占用`);
      }
    }

    await knex('advertisements').where('id', id).update(updateData);

    return { message: '广告更新成功' };
  }

  async delete(id: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    const ad = await knex('advertisements').where('id', id).first();
    if (!ad) {
      throw new NotFoundException(`广告 ${id} 不存在`);
    }

    await knex('advertisements').where('id', id).delete();

    return { message: '广告删除成功' };
  }

  async recordImpression(impressionDto: AdImpressionDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 检查广告是否存在且活跃
      const ad = await knex('advertisements')
        .where('id', impressionDto.ad_id)
        .where('status', 'active')
        .first();

      if (!ad) {
        return { success: false, message: '广告不存在或未激活' };
      }

      // 检查是否超过展示限制
      if (ad.max_impressions && ad.current_impressions >= ad.max_impressions) {
        return { success: false, message: '已达到最大展示次数' };
      }

      // 检查时间限制
      const now = new Date();
      if (ad.start_date && new Date(ad.start_date) > now) {
        return { success: false, message: '广告尚未开始' };
      }
      if (ad.end_date && new Date(ad.end_date) < now) {
        return { success: false, message: '广告已过期' };
      }

      // 记录展示
      const [impressionId] = await knex('ad_impressions').insert({
        ad_id: impressionDto.ad_id,
        user_id: impressionDto.user_id,
        page_url: impressionDto.page_url,
        referrer: impressionDto.referrer,
        user_agent: impressionDto.user_agent,
        ip_address: impressionDto.ip_address,
        session_id: impressionDto.session_id
      });

      // 更新广告展示计数
      await knex('advertisements')
        .where('id', impressionDto.ad_id)
        .increment('current_impressions', 1);

      return {
        success: true,
        impression_id: impressionId
      };

    } catch (error) {
      this.logger.error(`记录广告展示失败: ${error.message}`);
      return { success: false, message: '记录失败' };
    }
  }

  async recordClick(clickDto: AdClickDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      // 检查广告是否存在且活跃
      const ad = await knex('advertisements')
        .where('id', clickDto.ad_id)
        .where('status', 'active')
        .first();

      if (!ad) {
        return { success: false, message: '广告不存在或未激活' };
      }

      // 检查是否超过点击限制
      if (ad.max_clicks && ad.current_clicks >= ad.max_clicks) {
        return { success: false, message: '已达到最大点击次数' };
      }

      // 记录点击
      const [clickId] = await knex('ad_clicks').insert({
        ad_id: clickDto.ad_id,
        impression_id: clickDto.impression_id,
        user_id: clickDto.user_id,
        page_url: clickDto.page_url,
        referrer: clickDto.referrer,
        user_agent: clickDto.user_agent,
        ip_address: clickDto.ip_address,
        session_id: clickDto.session_id
      });

      // 更新广告点击计数
      await knex('advertisements')
        .where('id', clickDto.ad_id)
        .increment('current_clicks', 1);

      return {
        success: true,
        click_id: clickId,
        target_url: ad.target_url
      };

    } catch (error) {
      this.logger.error(`记录广告点击失败: ${error.message}`);
      return { success: false, message: '记录失败' };
    }
  }

  async getAdsForPlacement(placementDto: AdPlacementDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      let query = knex('advertisements')
        .where('status', 'active')
        .where('position', placementDto.position);

      // 时间过滤
      const now = new Date();
      query = query.where(function() {
        this.whereNull('start_date').orWhere('start_date', '<=', now);
      }).where(function() {
        this.whereNull('end_date').orWhere('end_date', '>=', now);
      });

      // 展示次数限制
      query = query.where(function() {
        this.whereNull('max_impressions')
            .orWhereRaw('current_impressions < max_impressions');
      });

      // 点击次数限制
      query = query.where(function() {
        this.whereNull('max_clicks')
            .orWhereRaw('current_clicks < max_clicks');
      });

      // 目标定位
      if (placementDto.user_id) {
        query = await this.adTargetingService.applyTargeting(query, {
          user_id: placementDto.user_id,
          user_type: placementDto.user_type,
          user_level: placementDto.user_level,
          page_url: placementDto.page_url
        });
      }

      // 页面定位
      if (placementDto.page_url) {
        query = query.where(function() {
          this.whereNull('target_pages')
              .orWhere('target_pages', 'like', `%"${placementDto.page_url}"%`);
        });
      }

      const limit = placementDto.limit || 5;
      const ads = await query
        .orderBy('priority', 'desc')
        .orderByRaw('RAND()')
        .limit(limit);

      return ads.map(ad => ({
        ...ad,
        target_user_levels: ad.target_user_levels ? JSON.parse(ad.target_user_levels) : null,
        target_pages: ad.target_pages ? JSON.parse(ad.target_pages) : null,
        tags: ad.tags ? JSON.parse(ad.tags) : null
      }));

    } catch (error) {
      this.logger.error(`获取广告位内容失败: ${error.message}`);
      return [];
    }
  }

  async bulkAction(bulkActionDto: BulkAdActionDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    try {
      switch (bulkActionDto.action) {
        case 'activate':
          await knex('advertisements')
            .whereIn('id', bulkActionDto.ad_ids)
            .update({ status: 'active' });
          break;

        case 'pause':
          await knex('advertisements')
            .whereIn('id', bulkActionDto.ad_ids)
            .update({ status: 'paused' });
          break;

        case 'delete':
          await knex('advertisements')
            .whereIn('id', bulkActionDto.ad_ids)
            .delete();
          break;

        case 'archive':
          await knex('advertisements')
            .whereIn('id', bulkActionDto.ad_ids)
            .update({ status: 'expired' });
          break;

        default:
          throw new BadRequestException(`不支持的批量操作: ${bulkActionDto.action}`);
      }

      return {
        affected_ads: bulkActionDto.ad_ids.length,
        action: bulkActionDto.action
      };

    } catch (error) {
      this.logger.error(`批量操作失败: ${error.message}`);
      throw error;
    }
  }

  async getStatistics(statisticsDto: AdStatisticsDto): Promise<any> {
    return await this.adAnalyticsService.getOverallStatistics(statisticsDto);
  }
}
