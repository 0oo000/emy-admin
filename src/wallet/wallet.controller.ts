import { Controller, Get, Post, Body, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get wallet by user ID' })
  @ApiResponse({ status: 200, description: 'Wallet retrieved successfully' })
  async findByUserId(@Param('userId', ParseIntPipe) userId: number) {
    const wallet = await this.walletService.findByUserId(userId);
    return {
      success: true,
      data: { wallet },
    };
  }

  @Post('balance-adjustments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create balance adjustment' })
  @ApiResponse({ status: 201, description: 'Balance adjustment created successfully' })
  async createBalanceAdjustment(@Body() createDto: any) {
    const adjustment = await this.walletService.createBalanceAdjustment(createDto);
    return {
      success: true,
      data: adjustment,
      message: '余额调整申请已提交'
    };
  }

  @Get('balance-adjustments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get balance adjustments' })
  @ApiResponse({ status: 200, description: 'Balance adjustments retrieved successfully' })
  async getBalanceAdjustments(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string
  ) {
    const result = await this.walletService.getBalanceAdjustments({ page, limit, status });
    return {
      success: true,
      data: result
    };
  }

  @Get('balance-adjustments/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pending balance adjustments' })
  @ApiResponse({ status: 200, description: 'Pending adjustments retrieved successfully' })
  async getPendingAdjustments() {
    const adjustments = await this.walletService.getPendingAdjustments();
    return {
      success: true,
      data: adjustments
    };
  }
}
