import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

import { UserTotp } from '../entities/user-totp.entity';
import { AuditService } from './audit.service';

@Injectable()
export class TotpService {
  private readonly logger = new Logger(TotpService.name);

  constructor(
    @InjectRepository(UserTotp)
    private totpRepository: Repository<UserTotp>,
    private auditService: AuditService,
  ) {}

  async generateSecret(userId: number, userEmail: string) {
    // 检查用户是否已经设置了TOTP
    const existingTotp = await this.totpRepository.findOne({
      where: { user_id: userId },
    });

    if (existingTotp && existingTotp.is_enabled) {
      throw new Error('用户已启用双因素认证');
    }

    // 生成密钥
    const secret = speakeasy.generateSecret({
      name: userEmail,
      issuer: 'Emby管理系统',
      length: 32,
    });

    // 生成备用码
    const backupCodes = this.generateBackupCodes();

    // 保存或更新TOTP设置
    let userTotp: UserTotp;
    if (existingTotp) {
      existingTotp.secret_key = secret.base32;
      existingTotp.backup_codes = backupCodes;
      existingTotp.is_enabled = false; // 需要验证后才启用
      userTotp = await this.totpRepository.save(existingTotp);
    } else {
      userTotp = this.totpRepository.create({
        user_id: userId,
        secret_key: secret.base32,
        backup_codes: backupCodes,
        is_enabled: false,
      });
      userTotp = await this.totpRepository.save(userTotp);
    }

    // 生成二维码
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    // 记录审计日志
    await this.auditService.log({
      user_id: userId,
      action: 'generate_totp_secret',
      resource_type: 'totp',
      resource_id: userId.toString(),
      result: 'success',
    });

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes,
      manualEntryKey: secret.base32,
    };
  }

  async enableTotp(userId: number, token: string) {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId },
    });

    if (!userTotp) {
      throw new Error('请先生成TOTP密钥');
    }

    if (userTotp.is_enabled) {
      throw new Error('双因素认证已启用');
    }

    // 验证令牌
    const isValid = this.verifyToken(userTotp.secret_key, token);
    if (!isValid) {
      throw new Error('验证码无效');
    }

    // 启用TOTP
    userTotp.is_enabled = true;
    await this.totpRepository.save(userTotp);

    // 记录审计日志
    await this.auditService.log({
      user_id: userId,
      action: 'enable_totp',
      resource_type: 'totp',
      resource_id: userId.toString(),
      result: 'success',
    });

    return { success: true, backupCodes: userTotp.backup_codes };
  }

  async disableTotp(userId: number, token?: string, backupCode?: string) {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId },
    });

    if (!userTotp || !userTotp.is_enabled) {
      throw new Error('双因素认证未启用');
    }

    // 验证令牌或备用码
    let isValid = false;
    if (token) {
      isValid = this.verifyToken(userTotp.secret_key, token);
    } else if (backupCode) {
      isValid = this.verifyBackupCode(userTotp, backupCode);
    } else {
      throw new Error('请提供验证码或备用码');
    }

    if (!isValid) {
      throw new Error('验证失败');
    }

    // 禁用TOTP
    userTotp.is_enabled = false;
    await this.totpRepository.save(userTotp);

    // 记录审计日志
    await this.auditService.log({
      user_id: userId,
      action: 'disable_totp',
      resource_type: 'totp',
      resource_id: userId.toString(),
      result: 'success',
    });

    return { success: true };
  }

  async verifyTotp(userId: number, token: string): Promise<boolean> {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId, is_enabled: true },
    });

    if (!userTotp) {
      return false;
    }

    const isValid = this.verifyToken(userTotp.secret_key, token);
    
    if (isValid) {
      // 更新最后使用时间
      userTotp.last_used_at = new Date();
      await this.totpRepository.save(userTotp);

      // 记录审计日志
      await this.auditService.log({
        user_id: userId,
        action: 'verify_totp',
        resource_type: 'totp',
        resource_id: userId.toString(),
        result: 'success',
      });
    } else {
      // 记录失败的验证尝试
      await this.auditService.log({
        user_id: userId,
        action: 'verify_totp',
        resource_type: 'totp',
        resource_id: userId.toString(),
        result: 'failure',
        error_message: '验证码无效',
      });
    }

    return isValid;
  }

  async verifyBackupCodeForUser(userId: number, backupCode: string): Promise<boolean> {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId, is_enabled: true },
    });

    if (!userTotp) {
      return false;
    }

    const isValid = this.verifyBackupCode(userTotp, backupCode);
    
    if (isValid) {
      // 移除已使用的备用码
      const backupCodes = userTotp.backup_codes.filter(code => code !== backupCode);
      userTotp.backup_codes = backupCodes;
      await this.totpRepository.save(userTotp);

      // 记录审计日志
      await this.auditService.log({
        user_id: userId,
        action: 'use_backup_code',
        resource_type: 'totp',
        resource_id: userId.toString(),
        result: 'success',
      });
    } else {
      // 记录失败的验证尝试
      await this.auditService.log({
        user_id: userId,
        action: 'use_backup_code',
        resource_type: 'totp',
        resource_id: userId.toString(),
        result: 'failure',
        error_message: '备用码无效',
      });
    }

    return isValid;
  }

  async regenerateBackupCodes(userId: number, token: string) {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId, is_enabled: true },
    });

    if (!userTotp) {
      throw new Error('双因素认证未启用');
    }

    // 验证令牌
    const isValid = this.verifyToken(userTotp.secret_key, token);
    if (!isValid) {
      throw new Error('验证码无效');
    }

    // 生成新的备用码
    const newBackupCodes = this.generateBackupCodes();
    userTotp.backup_codes = newBackupCodes;
    await this.totpRepository.save(userTotp);

    // 记录审计日志
    await this.auditService.log({
      user_id: userId,
      action: 'regenerate_backup_codes',
      resource_type: 'totp',
      resource_id: userId.toString(),
      result: 'success',
    });

    return { backupCodes: newBackupCodes };
  }

  async getTotpStatus(userId: number) {
    const userTotp = await this.totpRepository.findOne({
      where: { user_id: userId },
    });

    if (!userTotp) {
      return {
        enabled: false,
        hasSecret: false,
        backupCodesCount: 0,
      };
    }

    return {
      enabled: userTotp.is_enabled,
      hasSecret: !!userTotp.secret_key,
      backupCodesCount: userTotp.backup_codes?.length || 0,
      lastUsed: userTotp.last_used_at,
    };
  }

  private verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2, // 允许前后2个时间窗口的令牌
    });
  }

  private verifyBackupCode(userTotp: UserTotp, backupCode: string): boolean {
    return userTotp.backup_codes && userTotp.backup_codes.includes(backupCode);
  }

  private generateBackupCodes(): string[] {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      // 生成8位数字备用码
      const code = Math.random().toString().slice(2, 10);
      codes.push(code);
    }
    return codes;
  }

  async getUsersWithTotp() {
    const users = await this.totpRepository.find({
      where: { is_enabled: true },
      relations: ['user'],
    });

    return users.map(userTotp => ({
      userId: userTotp.user_id,
      email: userTotp.user?.email,
      username: userTotp.user?.username,
      lastUsed: userTotp.last_used_at,
      backupCodesCount: userTotp.backup_codes?.length || 0,
    }));
  }

  async getTotpStatistics() {
    const [total, enabled] = await Promise.all([
      this.totpRepository.count(),
      this.totpRepository.count({ where: { is_enabled: true } }),
    ]);

    const recentUsage = await this.totpRepository.count({
      where: {
        is_enabled: true,
        last_used_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 最近7天
      },
    });

    return {
      total,
      enabled,
      disabled: total - enabled,
      recentUsage,
      enabledRate: total > 0 ? (enabled / total * 100).toFixed(2) : 0,
    };
  }
}
