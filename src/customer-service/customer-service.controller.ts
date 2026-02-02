import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CustomerServiceService } from './customer-service.service';

@ApiTags('Customer Service')
@Controller('customer-service')
export class CustomerServiceController {
  constructor(private readonly customerServiceService: CustomerServiceService) {}

  /**
   * 获取启用的客服配置（前台）
   */
  @Get('active')
  @ApiOperation({ summary: '获取启用的客服配置' })
  @ApiResponse({ status: 200, description: '成功获取客服配置' })
  async getActiveServices() {
    const services = await this.customerServiceService.getActiveCustomerServices();
    return {
      success: true,
      data: services,
      message: 'Customer services retrieved successfully'
    };
  }

  /**
   * 发送客服消息
   */
  @Post('message')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送客服消息' })
  @ApiResponse({ status: 200, description: '消息发送成功' })
  async sendMessage(@Body() messageData: any) {
    const result = await this.customerServiceService.sendMessageToTelegram(messageData);
    return {
      success: true,
      data: result,
      message: '消息已发送，客服将尽快回复'
    };
  }

  /**
   * 获取会话历史
   */
  @Get('session/:sessionId')
  @ApiOperation({ summary: '获取会话历史' })
  @ApiResponse({ status: 200, description: '成功获取会话历史' })
  async getSessionHistory(@Param('sessionId') sessionId: string) {
    const history = await this.customerServiceService.getSessionHistory(sessionId);
    return {
      success: true,
      data: history,
      message: 'Session history retrieved successfully'
    };
  }

  /**
   * 获取客服统计
   */
  @Get('statistics')
  @ApiOperation({ summary: '获取客服统计' })
  @ApiResponse({ status: 200, description: '成功获取统计数据' })
  async getStatistics(@Query('days') days?: number) {
    const stats = await this.customerServiceService.getStatistics(days || 7);
    return {
      success: true,
      data: stats,
      message: 'Statistics retrieved successfully'
    };
  }
}

/**
 * 管理端控制器
 */
@ApiTags('Admin - Customer Service')
@Controller('admin/customer-service')
export class AdminCustomerServiceController {
  constructor(private readonly customerServiceService: CustomerServiceService) {}

  /**
   * 获取所有客服配置
   */
  @Get()
  @ApiOperation({ summary: '获取所有客服配置' })
  @ApiResponse({ status: 200, description: '成功获取所有配置' })
  async getAllServices() {
    const services = await this.customerServiceService.getAllCustomerServices();
    return {
      success: true,
      data: services,
      message: 'All customer services retrieved successfully'
    };
  }

  /**
   * 创建或更新客服配置
   */
  @Post()
  @ApiOperation({ summary: '创建或更新客服配置' })
  @ApiResponse({ status: 200, description: '配置保存成功' })
  async upsertService(@Body() configData: any) {
    const result = await this.customerServiceService.upsertCustomerServiceConfig(configData);
    return {
      success: true,
      data: result,
      message: 'Customer service config saved successfully'
    };
  }

  /**
   * 更新客服配置
   */
  @Put(':id')
  @ApiOperation({ summary: '更新客服配置' })
  @ApiResponse({ status: 200, description: '配置更新成功' })
  async updateService(@Param('id') id: number, @Body() updateData: any) {
    const result = await this.customerServiceService.updateCustomerService(id, updateData);
    return {
      success: true,
      data: result,
      message: 'Customer service updated successfully'
    };
  }

  /**
   * 删除客服配置
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除客服配置' })
  @ApiResponse({ status: 200, description: '配置删除成功' })
  async deleteService(@Param('id') id: number) {
    await this.customerServiceService.deleteCustomerService(id);
    return {
      success: true,
      message: 'Customer service deleted successfully'
    };
  }
}

/**
 * Telegram Webhook 控制器
 */
@Controller('customer-service/telegram/webhook')
export class CustomerServiceWebhookController {
  constructor(private readonly customerServiceService: CustomerServiceService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() update: any) {
    try {
      if (update.callback_query) {
        await this.customerServiceService.handleTelegramCallback(update.callback_query);
      }

      return { ok: true };
    } catch (error) {
      console.error('Customer service webhook error:', error);
      return { ok: false };
    }
  }
}

