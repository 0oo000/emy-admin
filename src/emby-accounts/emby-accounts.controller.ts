import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, HttpException, HttpStatus, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { EmbyAccountsService } from './emby-accounts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/public.decorator';

class CreateEmbyAccountDto {
  @ApiProperty()
  username!: string;
  @ApiProperty()
  email!: string;
  @ApiProperty()
  password!: string;
  @ApiProperty()
  plan_id!: number;
  @ApiProperty()
  device_limit!: number;
  @ApiProperty()
  expires_at!: string;
}

class UpdateEmbyAccountDto {
  username?: string;
  email?: string;
  password?: string;
  plan_id?: number;
  device_limit?: number;
  expires_at?: string;
  status?: string;
}

class SuspendAccountDto {
  @ApiProperty()
  reason!: string;
  duration_days?: number;
}

class ExtendAccountDto {
  @ApiProperty()
  months!: number;
}

@ApiTags('Emby账户管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('emby-accounts')
export class EmbyAccountsController {
  constructor(private readonly embyAccountsService: EmbyAccountsService) {}

  @Public()
  @Get('stats')
  @ApiOperation({ summary: '获取Emby账户统计信息' })
  @ApiResponse({ status: 200, description: '统计信息获取成功' })
  async getStats() {
    try {
      const stats = await this.embyAccountsService.getStats();
      return {
        success: true,
        data: { stats },
        message: '统计信息获取成功'
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '获取统计信息失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('test-connection')
  @ApiOperation({ summary: 'Test Emby server connection' })
  @ApiResponse({ status: 200, description: 'Connection test completed' })
  async testConnection() {
    const result = await this.embyAccountsService.testEmbyConnection();
    return {
      success: true,
      data: result,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all Emby accounts with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Accounts retrieved successfully' })
  async findAll(@Query() query: any) {
    const result = await this.embyAccountsService.findAll(query);
    return {
      success: true,
      data: result,
    };
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get Emby accounts by user ID' })
  @ApiParam({ name: 'userId', type: Number })
  @ApiResponse({ status: 200, description: 'User accounts retrieved successfully' })
  async findByUserId(@Param('userId', ParseIntPipe) userId: number) {
    const accounts = await this.embyAccountsService.findByUserId(userId);
    return {
      success: true,
      data: { accounts },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Emby account by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Account retrieved successfully' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const account = await this.embyAccountsService.findOne(id);
    return {
      success: true,
      data: { account },
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new Emby account' })
  @ApiResponse({ status: 201, description: 'Account created successfully' })
  async create(@Body() createEmbyAccountDto: any) {
    const account = await this.embyAccountsService.create(createEmbyAccountDto);
    return {
      success: true,
      data: { account },
      message: 'Emby account created successfully',
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Emby account' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Account updated successfully' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmbyAccountDto: any,
  ) {
    const account = await this.embyAccountsService.update(id, updateEmbyAccountDto);
    return {
      success: true,
      data: { account },
      message: 'Emby account updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除Emby账户' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '账户删除成功' })
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    try {
      await this.embyAccountsService.remove(id);
      return {
        success: true,
        message: 'Emby账户删除成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '删除账户失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Post(':id/suspend')
  @ApiOperation({ summary: '暂停Emby账户' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: SuspendAccountDto })
  @ApiResponse({ status: 200, description: '账户暂停成功' })
  async suspend(@Param('id', ParseIntPipe) id: number, @Body() suspendDto: SuspendAccountDto, @Request() req: any) {
    try {
      const account = await this.embyAccountsService.suspend(id, suspendDto, req.user.id);
      return {
        success: true,
        data: { account },
        message: '账户暂停成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '暂停账户失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Post(':id/activate')
  @ApiOperation({ summary: '激活Emby账户' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '账户激活成功' })
  async activate(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    try {
      const account = await this.embyAccountsService.activate(id, req.user.id);
      return {
        success: true,
        data: { account },
        message: '账户激活成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '激活账户失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Post(':id/extend')
  @ApiOperation({ summary: '延长Emby账户有效期' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: ExtendAccountDto })
  @ApiResponse({ status: 200, description: '账户延期成功' })
  async extend(@Param('id', ParseIntPipe) id: number, @Body() extendDto: ExtendAccountDto, @Request() req: any) {
    try {
      const account = await this.embyAccountsService.extend(id, extendDto.months, req.user.id);
      return {
        success: true,
        data: { account },
        message: `账户已延长${extendDto.months}个月`,
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '延长账户失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Post(':id/reset-password')
  @ApiOperation({ summary: '重置Emby账户密码' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '密码重置成功' })
  async resetPassword(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    try {
      const newPassword = await this.embyAccountsService.resetPassword(id, req.user.id);
      return {
        success: true,
        data: { newPassword },
        message: '密码重置成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '重置密码失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Get(':id/usage')
  @ApiOperation({ summary: '获取账户使用情况' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '使用情况获取成功' })
  async getUsage(@Param('id', ParseIntPipe) id: number) {
    try {
      const usage = await this.embyAccountsService.getUsage(id);
      return {
        success: true,
        data: { usage },
        message: '使用情况获取成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '获取使用情况失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('batch-create')
  @ApiOperation({ summary: '批量创建Emby账户' })
  @ApiResponse({ status: 201, description: '批量创建成功' })
  async batchCreate(@Body() batchCreateDto: { accounts: CreateEmbyAccountDto[], plan_id: number }, @Request() req: any) {
    try {
      const accounts = await this.embyAccountsService.batchCreate(batchCreateDto.accounts, batchCreateDto.plan_id, req.user.id);
      return {
        success: true,
        data: { accounts, count: accounts.length },
        message: `成功创建${accounts.length}个账户`,
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '批量创建失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }
}
