import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Body, 
  Param, 
  Query, 
  ParseIntPipe,
  UseGuards,
  Request
} from '@nestjs/common';
import { 
  BalanceAdjustmentsService, 
  CreateBalanceAdjustmentDto, 
  ApproveBalanceAdjustmentDto,
  BalanceAdjustmentQueryDto
} from '../services/balance-adjustments.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('financial/balance-adjustments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BalanceAdjustmentsController {
  constructor(private readonly balanceAdjustmentsService: BalanceAdjustmentsService) {}

  @Post()
  @Roles('admin', 'financial_manager')
  async create(@Body() createDto: CreateBalanceAdjustmentDto, @Request() req) {
    createDto.operator_id = req.user.id;
    return this.balanceAdjustmentsService.create(createDto);
  }

  @Get()
  @Roles('admin', 'financial_manager', 'customer_service')
  async findAll(@Query() query: BalanceAdjustmentQueryDto) {
    return this.balanceAdjustmentsService.findAll(query);
  }

  @Get('pending')
  @Roles('admin', 'financial_manager')
  async getPendingApprovals() {
    return this.balanceAdjustmentsService.getPendingApprovals();
  }

  @Get('statistics')
  @Roles('admin', 'financial_manager')
  async getStatistics() {
    return this.balanceAdjustmentsService.getStatistics();
  }

  @Get('user/:userId/history')
  @Roles('admin', 'financial_manager', 'customer_service')
  async getUserHistory(@Param('userId', ParseIntPipe) userId: number, @Query('limit') limit?: number) {
    return this.balanceAdjustmentsService.getUserAdjustmentHistory(userId, limit);
  }

  @Get(':id')
  @Roles('admin', 'financial_manager', 'customer_service')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.balanceAdjustmentsService.findOne(id);
  }

  @Post('validate')
  @Roles('admin', 'financial_manager')
  async validateAdjustment(@Body() createDto: CreateBalanceAdjustmentDto) {
    return this.balanceAdjustmentsService.validateAdjustment(createDto);
  }

  @Put(':id/approve')
  @Roles('admin', 'financial_manager')
  async approve(
    @Param('id', ParseIntPipe) id: number, 
    @Body() approveDto: ApproveBalanceAdjustmentDto,
    @Request() req
  ) {
    approveDto.approved_by = req.user.id;
    return this.balanceAdjustmentsService.approve(id, approveDto);
  }
}
