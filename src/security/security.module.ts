import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';
import { Permission } from './entities/permission.entity';
import { UserTotp } from './entities/user-totp.entity';
import { AuditLog } from './entities/audit-log.entity';
import { LoginLog } from './entities/login-log.entity';
import { SecurityEvent } from './entities/security-event.entity';
import { ApiKey } from './entities/api-key.entity';
import { UserSession } from './entities/user-session.entity';
import { SecurityConfig } from './entities/security-config.entity';

import { SecurityController } from './security.controller';
import { RoleController } from './role.controller';
import { AuditController } from './audit.controller';

import { RoleService } from './services/role.service';
import { PermissionService } from './services/permission.service';
import { TotpService } from './services/totp.service';
import { AuditService } from './services/audit.service';
import { SecurityEventService } from './services/security-event.service';
import { ApiKeyService } from './services/api-key.service';
import { SessionService } from './services/session.service';
import { SecurityConfigService } from './services/security-config.service';

import { JwtStrategy } from './strategies/jwt.strategy';
import { ApiKeyStrategy } from './strategies/api-key.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Role,
      UserRole,
      Permission,
      UserTotp,
      AuditLog,
      LoginLog,
      SecurityEvent,
      ApiKey,
      UserSession,
      SecurityConfig,
    ]),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [
    SecurityController,
    RoleController,
    AuditController,
  ],
  providers: [
    RoleService,
    PermissionService,
    TotpService,
    AuditService,
    SecurityEventService,
    ApiKeyService,
    SessionService,
    SecurityConfigService,
    JwtStrategy,
    ApiKeyStrategy,
  ],
  exports: [
    RoleService,
    PermissionService,
    TotpService,
    AuditService,
    SecurityEventService,
    ApiKeyService,
    SessionService,
    SecurityConfigService,
  ],
})
export class SecurityModule {}
