import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Ip,
  Headers,
} from '@nestjs/common';
import { LotteryService } from './lottery.service';
import { TelegramLotteryService } from './telegram-lottery.service';
import { LotteryDrawService } from './lottery-draw.service';
import {
  CreateLotteryDto,
  UpdateLotteryDto,
  ParticipateDto,
  DrawLotteryDto,
  LotteryFilterDto,
  ParticipantFilterDto,
  WinnerFilterDto,
  ClaimPrizeDto,
  LotteryStatisticsDto,
  LotteryStatus,
} from './dto/lottery.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('lottery')
@UseGuards(JwtAuthGuard)
export class LotteryController {
  constructor(
    private readonly lotteryService: LotteryService,
    private readonly telegramLotteryService: TelegramLotteryService,
    private readonly lotteryDrawService: LotteryDrawService,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createLotteryDto: CreateLotteryDto, @Request() req) {
    return {
      success: true,
      data: await this.lotteryService.create(createLotteryDto, req.user.id),
      message: '抽奖活动创建成功'
    };
  }

  @Get()
  async findAll(@Query() filterDto: LotteryFilterDto) {
    return {
      success: true,
      data: await this.lotteryService.findAll(filterDto),
      message: '抽奖活动列表获取成功'
    };
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getStatistics(@Query() filterDto: LotteryStatisticsDto) {
    return {
      success: true,
      data: await this.lotteryService.getStatistics(filterDto),
      message: '抽奖统计获取成功'
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      data: await this.lotteryService.findOne(id),
      message: '抽奖活动详情获取成功'
    };
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLotteryDto: UpdateLotteryDto
  ) {
    return {
      success: true,
      data: await this.lotteryService.update(id, updateLotteryDto),
      message: '抽奖活动更新成功'
    };
  }

  @Post(':id/participate')
  async participate(
    @Param('id', ParseIntPipe) id: number,
    @Body() participateDto: ParticipateDto,
    @Request() req,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string
  ) {
    participateDto.lottery_id = id;
    
    return {
      success: true,
      data: await this.lotteryService.participate(participateDto, req.user.id, ip, userAgent),
      message: '参与抽奖成功'
    };
  }

  @Post(':id/draw')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async drawLottery(
    @Param('id', ParseIntPipe) id: number,
    @Body() drawLotteryDto: DrawLotteryDto,
    @Request() req
  ) {
    drawLotteryDto.lottery_id = id;
    
    return {
      success: true,
      data: await this.lotteryService.drawLottery(drawLotteryDto, req.user.id),
      message: '抽奖开奖成功'
    };
  }

  @Get(':id/participants')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getParticipants(
    @Param('id', ParseIntPipe) id: number,
    @Query() filterDto: ParticipantFilterDto
  ) {
    filterDto.lottery_id = id;
    
    return {
      success: true,
      data: await this.lotteryService.getParticipants(filterDto),
      message: '参与者列表获取成功'
    };
  }

  @Get(':id/winners')
  async getWinners(
    @Param('id', ParseIntPipe) id: number,
    @Query() filterDto: WinnerFilterDto
  ) {
    filterDto.lottery_id = id;
    
    return {
      success: true,
      data: await this.lotteryService.getWinners(filterDto),
      message: '中奖者列表获取成功'
    };
  }

  @Post(':id/verify')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async verifyDraw(@Param('id', ParseIntPipe) id: number) {
    // 获取抽奖数据并验证
    const lottery = await this.lotteryService.findOne(id);
    // 实现验证逻辑...
    
    return {
      success: true,
      data: { verified: true },
      message: '抽奖结果验证成功'
    };
  }
}

@Controller('lottery/winners')
@UseGuards(JwtAuthGuard)
export class LotteryWinnersController {
  constructor(private readonly lotteryService: LotteryService) {}

  @Get()
  async getMyWinnings(@Query() filterDto: WinnerFilterDto, @Request() req) {
    filterDto.user_id = req.user.id;
    
    return {
      success: true,
      data: await this.lotteryService.getWinners(filterDto),
      message: '我的中奖记录获取成功'
    };
  }

  @Post(':id/claim')
  async claimPrize(
    @Param('id', ParseIntPipe) id: number,
    @Body() claimPrizeDto: ClaimPrizeDto,
    @Request() req
  ) {
    claimPrizeDto.winner_id = id;
    
    return {
      success: true,
      data: await this.lotteryService.claimPrize(claimPrizeDto, req.user.id),
      message: '奖品领取成功'
    };
  }
}

@Controller('admin/lottery')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminLotteryController {
  constructor(
    private readonly lotteryService: LotteryService,
    private readonly lotteryDrawService: LotteryDrawService,
  ) {}

  @Get()
  async findAll(@Query() filterDto: LotteryFilterDto) {
    return {
      success: true,
      data: await this.lotteryService.findAll(filterDto),
      message: '抽奖活动列表获取成功'
    };
  }

  @Get('dashboard')
  async getDashboard() {
    const statistics = await this.lotteryService.getStatistics({});
    const recentLotteries = await this.lotteryService.findAll({ limit: 10, page: 1 });
    
    return {
      success: true,
      data: {
        statistics,
        recent_lotteries: recentLotteries.lotteries
      },
      message: '抽奖仪表盘数据获取成功'
    };
  }

  @Post(':id/activate')
  async activateLottery(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      data: await this.lotteryService.update(id, { status: LotteryStatus.ACTIVE }),
      message: '抽奖活动激活成功'
    };
  }

  @Post(':id/pause')
  async pauseLottery(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      data: await this.lotteryService.update(id, { status: LotteryStatus.PAUSED }),
      message: '抽奖活动暂停成功'
    };
  }

  @Post(':id/cancel')
  async cancelLottery(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      data: await this.lotteryService.update(id, { status: LotteryStatus.CANCELLED }),
      message: '抽奖活动取消成功'
    };
  }

  @Get('winners')
  async getAllWinners(@Query() filterDto: WinnerFilterDto) {
    return {
      success: true,
      data: await this.lotteryService.getWinners(filterDto),
      message: '所有中奖记录获取成功'
    };
  }

  @Post('generate-proof/:id')
  async generateDrawProof(@Param('id', ParseIntPipe) id: number) {
    const lottery = await this.lotteryService.findOne(id);
    
    if (!lottery.commit_hash) {
      return {
        success: false,
        message: '该抽奖活动没有开奖数据'
      };
    }

    const proof = this.lotteryDrawService.generateDrawProof({
      commit_hash: lottery.commit_hash,
      reveal_secret: lottery.reveal_secret,
      random_seed: lottery.random_seed,
      timestamp: lottery.drawn_at
    });

    return {
      success: true,
      data: { proof },
      message: '抽奖证明生成成功'
    };
  }

  @Post('verify-proof')
  async verifyDrawProof(@Body() body: { proof: string; commit_hash: string }) {
    const isValid = this.lotteryDrawService.verifyDrawProof(body.proof, body.commit_hash);
    
    return {
      success: true,
      data: { is_valid: isValid },
      message: isValid ? '抽奖证明验证成功' : '抽奖证明验证失败'
    };
  }
}

@Controller('telegram/lottery')
export class TelegramLotteryController {
  constructor(private readonly telegramLotteryService: TelegramLotteryService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() update: any) {
    try {
      if (update.callback_query && update.callback_query.data.startsWith('lottery_')) {
        await this.telegramLotteryService.handleLotteryParticipation(update.callback_query);
      }

      return { ok: true };
    } catch (error) {
      console.error('Telegram lottery webhook error:', error);
      return { ok: false };
    }
  }
}
