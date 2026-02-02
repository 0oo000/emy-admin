import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  ValidationPipe
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AdvertisementsService } from './advertisements.service';
import { AdTargetingService } from './ad-targeting.service';
import { AdAnalyticsService } from './ad-analytics.service';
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

@Controller('api/v1')
export class AdvertisementsController {
  constructor(
    private readonly advertisementsService: AdvertisementsService,
    private readonly adTargetingService: AdTargetingService,
    private readonly adAnalyticsService: AdAnalyticsService,
  ) {}

  // 管理员接口
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/advertisements')
  async createAdvertisement(
    @Body(ValidationPipe) createAdDto: CreateAdvertisementDto,
    @Request() req
  ) {
    try {
      const result = await this.advertisementsService.create(createAdDto, req.user.id);
      return {
        success: true,
        message: '广告创建成功',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements')
  async getAdvertisements(@Query(ValidationPipe) filterDto: AdFilterDto) {
    try {
      const result = await this.advertisementsService.findAll(filterDto);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements/:id')
  async getAdvertisement(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.advertisementsService.findOne(id);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Put('admin/advertisements/:id')
  async updateAdvertisement(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateAdDto: UpdateAdvertisementDto
  ) {
    try {
      const result = await this.advertisementsService.update(id, updateAdDto);
      return {
        success: true,
        message: '广告更新成功',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('admin/advertisements/:id')
  async deleteAdvertisement(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.advertisementsService.delete(id);
      return {
        success: true,
        message: '广告删除成功',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/advertisements/bulk-action')
  async bulkAction(@Body(ValidationPipe) bulkActionDto: BulkAdActionDto) {
    try {
      const result = await this.advertisementsService.bulkAction(bulkActionDto);
      return {
        success: true,
        message: '批量操作完成',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements/:id/statistics')
  async getAdStatistics(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.adAnalyticsService.getAdStatistics(id);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements/statistics/overview')
  async getOverallStatistics(@Query(ValidationPipe) statisticsDto: AdStatisticsDto) {
    try {
      const result = await this.adAnalyticsService.getOverallStatistics(statisticsDto);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements/:id/targeting/recommendations')
  async getTargetingRecommendations(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.adTargetingService.getTargetingRecommendations(id);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/advertisements/:id/targeting/optimize')
  async optimizeTargeting(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.adTargetingService.optimizeTargeting(id);
      return {
        success: true,
        message: '定位优化完成',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/advertisements/report/generate')
  async generateReport(@Body() reportOptions: any) {
    try {
      const result = await this.adAnalyticsService.generateReport(reportOptions);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/advertisements/metrics/realtime')
  async getRealtimeMetrics() {
    try {
      const result = await this.adAnalyticsService.getRealtimeMetrics();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  // 公共接口（用于前端展示广告）
  @Get('advertisements/placement')
  async getAdsForPlacement(@Query(ValidationPipe) placementDto: AdPlacementDto) {
    try {
      const result = await this.advertisementsService.getAdsForPlacement(placementDto);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: []
      };
    }
  }

  @Post('advertisements/impression')
  @HttpCode(HttpStatus.OK)
  async recordImpression(@Body(ValidationPipe) impressionDto: AdImpressionDto) {
    try {
      const result = await this.advertisementsService.recordImpression(impressionDto);
      return result;
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @Post('advertisements/click')
  @HttpCode(HttpStatus.OK)
  async recordClick(@Body(ValidationPipe) clickDto: AdClickDto) {
    try {
      const result = await this.advertisementsService.recordClick(clickDto);
      return result;
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  // 用户接口（可选，用于用户查看自己的广告）
  @UseGuards(JwtAuthGuard)
  @Get('user/advertisements')
  async getUserAdvertisements(@Request() req, @Query(ValidationPipe) filterDto: AdFilterDto) {
    try {
      // 只显示用户自己创建的广告
      const userFilterDto = { ...filterDto, created_by: req.user.id };
      const result = await this.advertisementsService.findAll(userFilterDto);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('user/advertisements')
  async createUserAdvertisement(
    @Body(ValidationPipe) createAdDto: CreateAdvertisementDto,
    @Request() req
  ) {
    try {
      // 用户创建的广告默认为草稿状态，需要管理员审核
      const userCreateDto = { ...createAdDto, status: 'draft' };
      const result = await this.advertisementsService.create(userCreateDto, req.user.id);
      return {
        success: true,
        message: '广告提交成功，等待审核',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }
}
