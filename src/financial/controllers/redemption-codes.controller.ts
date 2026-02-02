import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  ParseIntPipe,
  UseGuards,
  Request
} from '@nestjs/common';
import { 
  RedemptionCodesService, 
  CreateRedemptionCodeBatchDto, 
  UseRedemptionCodeDto,
  RedemptionCodeQueryDto
} from '../services/redemption-codes.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('financial/redemption-codes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RedemptionCodesController {
  constructor(private readonly redemptionCodesService: RedemptionCodesService) {}

  @Post('batches')
  @Roles('admin', 'financial_manager')
  async createBatch(@Body() createDto: CreateRedemptionCodeBatchDto, @Request() req) {
    createDto.created_by = req.user.id;
    return this.redemptionCodesService.createBatch(createDto);
  }

  @Get('batches')
  @Roles('admin', 'financial_manager', 'customer_service')
  async findAllBatches(@Query() query: any) {
    return this.redemptionCodesService.findAllBatches(query);
  }

  @Get()
  @Roles('admin', 'financial_manager', 'customer_service')
  async findAllCodes(@Query() query: RedemptionCodeQueryDto) {
    return this.redemptionCodesService.findAllCodes(query);
  }

  @Get('statistics')
  @Roles('admin', 'financial_manager')
  async getStatistics() {
    return this.redemptionCodesService.getStatistics();
  }

  @Get('code/:code')
  @Roles('admin', 'financial_manager', 'customer_service')
  async findByCode(@Param('code') code: string) {
    return this.redemptionCodesService.findByCode(code);
  }

  @Post('validate')
  async validateCode(@Body() body: { code: string }) {
    return this.redemptionCodesService.validateCode(body.code);
  }

  @Post('use')
  async useCode(@Body() useDto: UseRedemptionCodeDto) {
    return this.redemptionCodesService.use(useDto);
  }
}
