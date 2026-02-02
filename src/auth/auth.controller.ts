import { Controller, Post, Body, UseGuards, Request, Get, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

class LoginDto {
  @ApiProperty()
  @IsString()
  username!: string;

  @ApiProperty()
  @IsString()
  password!: string;
}

class RegisterDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  username!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  role?: string;
}

class RefreshTokenDto {
  @ApiProperty()
  refreshToken!: string;
}

class ChangePasswordDto {
  @ApiProperty()
  oldPassword!: string;

  @ApiProperty()
  newPassword!: string;
}

@ApiTags('认证系统')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '用户注册' })
  @ApiResponse({ status: 201, description: '注册成功' })
  @ApiBody({ type: RegisterDto })
  async register(@Body() registerDto: RegisterDto) {
    try {
      const result = await this.authService.register(registerDto);
      return {
        success: true,
        data: result,
        message: '用户注册成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '注册失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @ApiOperation({ summary: '用户登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  @ApiBody({ type: LoginDto })
  async login(@Request() req: any) {
    try {
      const result = await this.authService.login(req.user);
      return {
        success: true,
        data: result,
        message: '登录成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '登录失败',
        error: error instanceof Error ? error instanceof Error ? error.message : "Unknown error" : 'Unknown error'
      }, HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('refresh')
  @ApiOperation({ summary: '刷新访问令牌' })
  @ApiResponse({ status: 200, description: '令牌刷新成功' })
  @ApiBody({ type: RefreshTokenDto })
  async refresh(@Body() refreshDto: RefreshTokenDto) {
    try {
      const result = await this.authService.refreshToken(refreshDto.refreshToken);
      return {
        success: true,
        data: result,
        message: '令牌刷新成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '令牌刷新失败',
        error: error instanceof Error ? error instanceof Error ? error.message : "Unknown error" : 'Unknown error'
      }, HttpStatus.UNAUTHORIZED);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiOperation({ summary: '获取用户信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getProfile(@Request() req: any) {
    try {
      const user = await this.authService.getProfile(req.user.id);
      return {
        success: true,
        data: { user },
        message: '获取用户信息成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '获取用户信息失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiOperation({ summary: '用户登出' })
  @ApiResponse({ status: 200, description: '登出成功' })
  async logout(@Request() req: any) {
    try {
      await this.authService.logout(req.user.id);
      return {
        success: true,
        message: '登出成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '登出失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @ApiOperation({ summary: '修改密码' })
  @ApiResponse({ status: 200, description: '密码修改成功' })
  @ApiBody({ type: ChangePasswordDto })
  async changePassword(@Request() req: any, @Body() changePasswordDto: ChangePasswordDto) {
    try {
      await this.authService.changePassword(req.user.id, changePasswordDto.oldPassword, changePasswordDto.newPassword);
      return {
        success: true,
        message: '密码修改成功',
      };
    } catch (error) {
      throw new HttpException({
        success: false,
        message: '密码修改失败',
        error: error instanceof Error ? error.message : "Unknown error"
      }, HttpStatus.BAD_REQUEST);
    }
  }
}
