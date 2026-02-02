import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Role } from '../entities/role.entity';
import { UserRole } from '../entities/user-role.entity';
import { Permission } from '../entities/permission.entity';
import { AuditService } from './audit.service';

@Injectable()
export class RoleService {
  private readonly logger = new Logger(RoleService.name);

  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private userRoleRepository: Repository<UserRole>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    private auditService: AuditService,
  ) {}

  async getRoles(includeSystem: boolean = false) {
    const where: any = { is_active: true };
    if (!includeSystem) {
      where.is_system = false;
    }

    return await this.roleRepository.find({
      where,
      order: { created_at: 'DESC' },
    });
  }

  async getRole(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new Error('角色不存在');
    }

    return role;
  }

  async createRole(data: {
    name: string;
    display_name: string;
    description?: string;
    permissions: string[];
  }, createdBy: number) {
    // 检查角色名是否已存在
    const existingRole = await this.roleRepository.findOne({
      where: { name: data.name },
    });

    if (existingRole) {
      throw new Error('角色名已存在');
    }

    // 验证权限
    await this.validatePermissions(data.permissions);

    const role = this.roleRepository.create({
      ...data,
      permissions: data.permissions,
    });

    const savedRole = await this.roleRepository.save(role);

    // 记录审计日志
    await this.auditService.log({
      user_id: createdBy,
      action: 'create',
      resource_type: 'role',
      resource_id: savedRole.id.toString(),
      new_values: savedRole,
      result: 'success',
    });

    return savedRole;
  }

  async updateRole(id: number, data: Partial<Role>, updatedBy: number) {
    const role = await this.getRole(id);

    if (role.is_system) {
      throw new Error('系统角色不能修改');
    }

    const oldValues = { ...role };

    // 如果更新权限，需要验证
    if (data.permissions) {
      await this.validatePermissions(data.permissions);
    }

    Object.assign(role, data);
    const updatedRole = await this.roleRepository.save(role);

    // 记录审计日志
    await this.auditService.log({
      user_id: updatedBy,
      action: 'update',
      resource_type: 'role',
      resource_id: id.toString(),
      old_values: oldValues,
      new_values: updatedRole,
      result: 'success',
    });

    return updatedRole;
  }

  async deleteRole(id: number, deletedBy: number) {
    const role = await this.getRole(id);

    if (role.is_system) {
      throw new Error('系统角色不能删除');
    }

    // 检查是否有用户使用此角色
    const userCount = await this.userRoleRepository.count({
      where: { role_id: id, is_active: true },
    });

    if (userCount > 0) {
      throw new Error('该角色正在被使用，无法删除');
    }

    role.is_active = false;
    await this.roleRepository.save(role);

    // 记录审计日志
    await this.auditService.log({
      user_id: deletedBy,
      action: 'delete',
      resource_type: 'role',
      resource_id: id.toString(),
      old_values: role,
      result: 'success',
    });
  }

  async assignRoleToUser(userId: number, roleId: number, assignedBy: number, expiresAt?: Date) {
    // 检查角色是否存在
    const role = await this.getRole(roleId);

    // 检查是否已经分配
    const existingAssignment = await this.userRoleRepository.findOne({
      where: { user_id: userId, role_id: roleId, is_active: true },
    });

    if (existingAssignment) {
      throw new Error('用户已拥有此角色');
    }

    const userRole = this.userRoleRepository.create({
      user_id: userId,
      role_id: roleId,
      assigned_by: assignedBy,
      expires_at: expiresAt,
    });

    const savedUserRole = await this.userRoleRepository.save(userRole);

    // 记录审计日志
    await this.auditService.log({
      user_id: assignedBy,
      action: 'assign_role',
      resource_type: 'user_role',
      resource_id: `${userId}-${roleId}`,
      new_values: { userId, roleId, roleName: role.name },
      result: 'success',
    });

    return savedUserRole;
  }

  async removeRoleFromUser(userId: number, roleId: number, removedBy: number) {
    const userRole = await this.userRoleRepository.findOne({
      where: { user_id: userId, role_id: roleId, is_active: true },
      relations: ['role'],
    });

    if (!userRole) {
      throw new Error('用户角色分配不存在');
    }

    userRole.is_active = false;
    await this.userRoleRepository.save(userRole);

    // 记录审计日志
    await this.auditService.log({
      user_id: removedBy,
      action: 'remove_role',
      resource_type: 'user_role',
      resource_id: `${userId}-${roleId}`,
      old_values: { userId, roleId, roleName: userRole.role.name },
      result: 'success',
    });
  }

  async getUserRoles(userId: number) {
    const userRoles = await this.userRoleRepository.find({
      where: { 
        user_id: userId, 
        is_active: true,
      },
      relations: ['role'],
    });

    // 过滤掉过期的角色
    const activeRoles = userRoles.filter(ur => 
      !ur.expires_at || ur.expires_at > new Date()
    );

    return activeRoles.map(ur => ur.role);
  }

  async getUserPermissions(userId: number): Promise<string[]> {
    const roles = await this.getUserRoles(userId);
    const permissions = new Set<string>();

    for (const role of roles) {
      if (role.permissions.includes('*')) {
        // 超级权限，返回所有权限
        const allPermissions = await this.permissionRepository.find();
        return allPermissions.map(p => p.name);
      }

      role.permissions.forEach(permission => {
        permissions.add(permission);
      });
    }

    return Array.from(permissions);
  }

  async hasPermission(userId: number, permission: string): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    
    // 检查是否有超级权限
    if (userPermissions.includes('*')) {
      return true;
    }

    // 检查具体权限
    if (userPermissions.includes(permission)) {
      return true;
    }

    // 检查通配符权限
    const wildcardPermissions = userPermissions.filter(p => p.endsWith('.*'));
    for (const wildcardPerm of wildcardPermissions) {
      const prefix = wildcardPerm.slice(0, -2); // 移除 .*
      if (permission.startsWith(prefix + '.')) {
        return true;
      }
    }

    return false;
  }

  async checkPermission(userId: number, permission: string) {
    const hasPermission = await this.hasPermission(userId, permission);
    if (!hasPermission) {
      throw new Error(`权限不足: ${permission}`);
    }
  }

  private async validatePermissions(permissions: string[]) {
    // 如果包含超级权限，直接返回
    if (permissions.includes('*')) {
      return;
    }

    // 验证每个权限是否存在
    for (const permission of permissions) {
      if (permission.endsWith('.*')) {
        // 通配符权限，检查资源是否存在
        const resource = permission.slice(0, -2);
        const resourcePermissions = await this.permissionRepository.find({
          where: { resource },
        });

        if (resourcePermissions.length === 0) {
          throw new Error(`无效的权限资源: ${resource}`);
        }
      } else {
        // 具体权限，检查是否存在
        const permissionEntity = await this.permissionRepository.findOne({
          where: { name: permission },
        });

        if (!permissionEntity) {
          throw new Error(`无效的权限: ${permission}`);
        }
      }
    }
  }

  async getPermissions() {
    return await this.permissionRepository.find({
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async createPermission(data: {
    name: string;
    display_name: string;
    description?: string;
    resource: string;
    action: string;
    conditions?: any;
  }) {
    // 检查权限名是否已存在
    const existingPermission = await this.permissionRepository.findOne({
      where: { name: data.name },
    });

    if (existingPermission) {
      throw new Error('权限名已存在');
    }

    const permission = this.permissionRepository.create(data);
    return await this.permissionRepository.save(permission);
  }

  async getRoleUsers(roleId: number, page: number = 1, limit: number = 20) {
    const [userRoles, total] = await this.userRoleRepository.findAndCount({
      where: { role_id: roleId, is_active: true },
      relations: ['user'],
      skip: (page - 1) * limit,
      take: limit,
      order: { assigned_at: 'DESC' },
    });

    return {
      users: userRoles.map(ur => ({
        ...ur.user,
        assigned_at: ur.assigned_at,
        expires_at: ur.expires_at,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async cleanupExpiredRoles() {
    this.logger.log('清理过期的角色分配');
    
    const expiredRoles = await this.userRoleRepository.find({
      where: {
        is_active: true,
        expires_at: new Date(),
      },
    });

    for (const userRole of expiredRoles) {
      userRole.is_active = false;
      await this.userRoleRepository.save(userRole);
      
      this.logger.log(`用户 ${userRole.user_id} 的角色 ${userRole.role_id} 已过期`);
    }

    return expiredRoles.length;
  }
}
