import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { PlansService } from './plans.service';

@ApiTags('Plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @ApiOperation({ summary: 'Get all plans' })
  @ApiResponse({ status: 200, description: 'Plans retrieved successfully' })
  async findAll() {
    const plans = await this.plansService.findAll();
    return {
      success: true,
      data: { plans },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get plan by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Plan retrieved successfully' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const plan = await this.plansService.findOne(id);
    return {
      success: true,
      data: { plan },
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new plan' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: '月度会员' },
        description: { type: 'string', example: '30天Emby会员服务' },
        price: { type: 'number', example: 15.00 },
        duration_days: { type: 'number', example: 30 },
        max_devices: { type: 'number', example: 2 },
        features: { type: 'array', items: { type: 'string' }, example: ['高清播放', '2个设备'] },
        status: { type: 'string', enum: ['active', 'inactive'], example: 'active' }
      },
      required: ['name', 'price', 'duration_days']
    }
  })
  @ApiResponse({ status: 201, description: 'Plan created successfully' })
  async create(@Body() createPlanDto: any) {
    const plan = await this.plansService.create(createPlanDto);
    return {
      success: true,
      data: { plan },
      message: 'Plan created successfully',
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update plan' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        price: { type: 'number' },
        duration_days: { type: 'number' },
        max_devices: { type: 'number' },
        features: { type: 'array', items: { type: 'string' } },
        status: { type: 'string', enum: ['active', 'inactive'] }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Plan updated successfully' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlanDto: any,
  ) {
    const plan = await this.plansService.update(id, updatePlanDto);
    return {
      success: true,
      data: { plan },
      message: 'Plan updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete plan (archive)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Plan archived successfully' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.plansService.remove(id);
    return {
      success: true,
      message: 'Plan archived successfully',
    };
  }

  @Put(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle plan status (active/inactive)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Plan status toggled successfully' })
  async toggleStatus(@Param('id', ParseIntPipe) id: number) {
    const plan = await this.plansService.toggleStatus(id);
    return {
      success: true,
      data: { plan },
      message: 'Plan status toggled successfully',
    };
  }
}
