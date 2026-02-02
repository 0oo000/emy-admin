import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  ParseIntPipe,
  UseGuards,
  Request
} from '@nestjs/common';
import { 
  DiscountCodesService, 
  CreateDiscountCodeDto, 
  UpdateDiscountCodeDto,
  UseDiscountCodeDto,
  DiscountCodeQueryDto
} from '../services/discount-codes.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('financial/discount-codes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DiscountCodesController {
  constructor(private readonly discountCodesService: DiscountCodesService) {}

  @Post()
  @Roles('admin', 'financial_manager')
  async create(@Body() createDto: CreateDiscountCodeDto, @Request() req) {
    createDto.created_by = req.user.id;
    return this.discountCodesService.create(createDto);
  }

  @Get()
  @Roles('admin', 'financial_manager', 'customer_service')
  async findAll(@Query() query: DiscountCodeQueryDto) {
    return this.discountCodesService.findAll(query);
  }

  @Get('statistics')
  @Roles('admin', 'financial_manager')
  async getStatistics() {
    return this.discountCodesService.getStatistics();
  }

  @Get(':id')
  @Roles('admin', 'financial_manager', 'customer_service')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.discountCodesService.findOne(id);
  }

  @Get('code/:code')
  @Roles('admin', 'financial_manager', 'customer_service')
  async findByCode(@Param('code') code: string) {
    return this.discountCodesService.findByCode(code);
  }

  @Post('validate')
  async validateCode(@Body() body: { code: string; user_id: number; amount: number }) {
    return this.discountCodesService.validateCode(body.code, body.user_id, body.amount);
  }

  @Post('use')
  async useCode(@Body() useDto: UseDiscountCodeDto) {
    return this.discountCodesService.use(useDto);
  }

  @Put(':id')
  @Roles('admin', 'financial_manager')
  async update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateDto: UpdateDiscountCodeDto,
    @Request() req
  ) {
    return this.discountCodesService.update(id, updateDto, req.user.id);
  }

  @Delete(':id')
  @Roles('admin', 'financial_manager')
  async delete(@Param('id', ParseIntPipe) id: number, @Request() req) {
    await this.discountCodesService.delete(id, req.user.id);
    return { message: '优惠码删除成功' };
  }
}
