import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { EmbyClustersService } from './emby-clusters.service';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto } from './dto/create-emby-cluster.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('admin/emby-clusters')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class EmbyClustersController {
  constructor(private readonly embyClustersService: EmbyClustersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createEmbyClusterDto: CreateEmbyClusterDto) {
    return {
      success: true,
      data: await this.embyClustersService.create(createEmbyClusterDto),
      message: 'Emby cluster created successfully'
    };
  }

  @Get()
  async findAll() {
    return {
      success: true,
      data: await this.embyClustersService.findAll(),
      message: 'Emby clusters retrieved successfully'
    };
  }

  @Get('stats')
  async getStats() {
    return {
      success: true,
      data: await this.embyClustersService.getClusterStats(),
      message: 'Cluster statistics retrieved successfully'
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      data: await this.embyClustersService.findOne(id),
      message: 'Emby cluster retrieved successfully'
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmbyClusterDto: UpdateEmbyClusterDto,
  ) {
    return {
      success: true,
      data: await this.embyClustersService.update(id, updateEmbyClusterDto),
      message: 'Emby cluster updated successfully'
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.embyClustersService.remove(id);
    return {
      success: true,
      message: 'Emby cluster deleted successfully'
    };
  }

  @Post(':id/health-check')
  @HttpCode(HttpStatus.OK)
  async performHealthCheck(@Param('id', ParseIntPipe) id: number) {
    await this.embyClustersService.performHealthCheck(id);
    return {
      success: true,
      message: 'Health check performed successfully'
    };
  }

  @Post('health-check-all')
  @HttpCode(HttpStatus.OK)
  async performAllHealthChecks() {
    await this.embyClustersService.performHealthCheck();
    return {
      success: true,
      message: 'Health check performed for all clusters'
    };
  }

  @Post('sync-all')
  @HttpCode(HttpStatus.OK)
  async syncAllClusters() {
    await this.embyClustersService.syncAllClusters();
    return {
      success: true,
      message: 'All clusters synced successfully'
    };
  }

  @Get('active/select')
  async getActiveCluster() {
    return {
      success: true,
      data: await this.embyClustersService.getActiveCluster(),
      message: 'Active cluster selected successfully'
    };
  }
}
