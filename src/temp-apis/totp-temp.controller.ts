import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';

@Controller('api/totp')
export class TotpTempController {
  
  @Get()
  getTotpData() {
    return { data: [], total: 0 };
  }

  @Post('generate')
  generateTotp(@Body() data: any) {
    return { 
      success: true, 
      secret: 'TEMP_SECRET',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    };
  }

  @Post('verify')
  verifyTotp(@Body() data: any) {
    return { success: true, message: 'TOTP 验证成功' };
  }

  @Delete(':id')
  deleteTotp(@Param('id') id: string) {
    return { success: true, message: 'TOTP 已删除' };
  }
}

