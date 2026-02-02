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
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { TelegramService } from './telegram.service';
import { NotificationService } from './notification.service';
import {
  CreateTicketDto,
  UpdateTicketDto,
  CreateTicketMessageDto,
  TicketFilterDto,
  TicketSatisfactionDto,
  BulkTicketActionDto,
} from './dto/ticket.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
    private readonly telegramService: TelegramService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTicketDto: CreateTicketDto, @Request() req) {
    return {
      success: true,
      data: await this.ticketsService.create(createTicketDto, req.user.id),
      message: '工单创建成功'
    };
  }

  @Get()
  async findAll(@Query() filterDto: TicketFilterDto, @Request() req) {
    // 普通用户只能查看自己的工单
    if (req.user.role !== 'admin') {
      filterDto.user_id = req.user.id;
    }

    return {
      success: true,
      data: await this.ticketsService.findAll(filterDto),
      message: '工单列表获取成功'
    };
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getStatistics() {
    return {
      success: true,
      data: await this.ticketsService.getStatistics(),
      message: '工单统计获取成功'
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const ticket = await this.ticketsService.findOne(id);
    
    // 检查权限：管理员可以查看所有工单，用户只能查看自己的工单
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
      return {
        success: false,
        message: '无权访问此工单'
      };
    }

    return {
      success: true,
      data: ticket,
      message: '工单详情获取成功'
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTicketDto: UpdateTicketDto,
    @Request() req
  ) {
    // 检查权限
    const ticket = await this.ticketsService.findOne(id);
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
      return {
        success: false,
        message: '无权修改此工单'
      };
    }

    // 普通用户只能修改有限字段
    if (req.user.role !== 'admin') {
      const allowedFields = ['subject', 'description', 'priority'];
      const filteredDto = {};
      allowedFields.forEach(field => {
        if (updateTicketDto[field] !== undefined) {
          filteredDto[field] = updateTicketDto[field];
        }
      });
      updateTicketDto = filteredDto as UpdateTicketDto;
    }

    return {
      success: true,
      data: await this.ticketsService.update(id, updateTicketDto, req.user.id),
      message: '工单更新成功'
    };
  }

  @Post(':id/messages')
  async addMessage(
    @Param('id', ParseIntPipe) id: number,
    @Body() createMessageDto: CreateTicketMessageDto,
    @Request() req
  ) {
    createMessageDto.ticket_id = id;
    
    // 检查权限
    const ticket = await this.ticketsService.findOne(id);
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
      return {
        success: false,
        message: '无权回复此工单'
      };
    }

    // 设置发送者类型
    createMessageDto.sender_type = req.user.role === 'admin' ? 'admin' : 'user';

    return {
      success: true,
      data: await this.ticketsService.addMessage(createMessageDto, req.user.id),
      message: '消息发送成功'
    };
  }

  @Post(':id/satisfaction')
  async setSatisfaction(
    @Param('id', ParseIntPipe) id: number,
    @Body() satisfactionDto: TicketSatisfactionDto,
    @Request() req
  ) {
    satisfactionDto.ticket_id = id;
    
    // 检查权限
    const ticket = await this.ticketsService.findOne(id);
    if (ticket.user_id !== req.user.id) {
      return {
        success: false,
        message: '只能为自己的工单评分'
      };
    }

    return {
      success: true,
      data: await this.ticketsService.setSatisfaction(satisfactionDto),
      message: '满意度评价提交成功'
    };
  }

  @Post('bulk-action')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async bulkAction(@Body() bulkActionDto: BulkTicketActionDto, @Request() req) {
    return {
      success: true,
      data: await this.ticketsService.bulkAction(bulkActionDto, req.user.id),
      message: '批量操作完成'
    };
  }

  @Post('send-notification')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async sendBulkNotification(
    @Body() notificationDto: { user_ids: number[]; subject: string; message: string }
  ) {
    await this.notificationService.sendBulkNotification(
      notificationDto.user_ids,
      notificationDto.subject,
      notificationDto.message
    );

    return {
      success: true,
      message: '批量通知发送成功'
    };
  }
}

@Controller('admin/tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminTicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
    private readonly notificationService: NotificationService,
  ) {}

  @Get()
  async findAll(@Query() filterDto: TicketFilterDto) {
    return {
      success: true,
      data: await this.ticketsService.findAll(filterDto),
      message: '工单列表获取成功'
    };
  }

  @Get('dashboard')
  async getDashboard() {
    const stats = await this.ticketsService.getStatistics();
    
    // 可以添加更多仪表盘数据
    return {
      success: true,
      data: {
        ...stats,
        recent_tickets: await this.ticketsService.findAll({ 
          limit: 10, 
          page: 1 
        })
      },
      message: '仪表盘数据获取成功'
    };
  }

  @Post(':id/assign')
  async assignTicket(
    @Param('id', ParseIntPipe) id: number,
    @Body('assigned_to', ParseIntPipe) assignedTo: number,
    @Request() req
  ) {
    return {
      success: true,
      data: await this.ticketsService.update(id, { assigned_to: assignedTo }, req.user.id),
      message: '工单分配成功'
    };
  }

  @Post(':id/escalate')
  async escalateTicket(@Param('id', ParseIntPipe) id: number, @Request() req) {
    await this.ticketsService.update(id, { is_escalated: true } as any, req.user.id);
    await this.notificationService.sendTicketEscalationNotification(id);

    return {
      success: true,
      message: '工单升级成功'
    };
  }

  @Post(':id/close')
  async closeTicket(@Param('id', ParseIntPipe) id: number, @Request() req) {
    await this.ticketsService.update(id, { status: 'closed' }, req.user.id);

    return {
      success: true,
      message: '工单关闭成功'
    };
  }

  @Post(':id/reopen')
  async reopenTicket(@Param('id', ParseIntPipe) id: number, @Request() req) {
    await this.ticketsService.update(id, { status: 'open' }, req.user.id);

    return {
      success: true,
      message: '工单重新开启成功'
    };
  }
}

@Controller('telegram/webhook')
export class TelegramWebhookController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() update: any) {
    try {
      if (update.callback_query) {
        await this.telegramService.handleCallback(update.callback_query);
      } else if (update.message) {
        await this.telegramService.handleTextMessage(update.message);
      }

      return { ok: true };
    } catch (error) {
      console.error('Telegram webhook error:', error);
      return { ok: false };
    }
  }
}
