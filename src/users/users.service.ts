import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll(query: any = {}) {
    const { page = 1, limit = 10, role, status, search } = query;
    const offset = (page - 1) * limit;

    const knex = this.databaseService.getKnex();
    let queryBuilder = knex('users').select([
      'id',
      'email',
      'role',
      'status',
      'tg_id',
      'tg_username',
      'created_at',
      'updated_at',
    ]);

    if (role) {
      queryBuilder = queryBuilder.where('role', role);
    }

    if (status) {
      queryBuilder = queryBuilder.where('status', status);
    }

    if (search) {
      queryBuilder = queryBuilder.where(function() {
        this.where('email', 'like', `%${search}%`)
            .orWhere('tg_username', 'like', `%${search}%`);
      });
    }

    const [users, totalResult] = await Promise.all([
      queryBuilder
        .orderBy('created_at', 'desc')
        .limit(limit)
        .offset(offset),
      knex('users').count('* as count').first(),
    ]);

    const total = parseInt(String(totalResult?.count || 0));
    const totalPages = Math.ceil(total / limit);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: number) {
    const knex = this.databaseService.getKnex();
    
    const user = await knex('users')
      .select([
        'id',
        'email',
        'role',
        'status',
        'tg_id',
        'tg_username',
        'created_at',
        'updated_at',
      ])
      .where('id', id)
      .first();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string) {
    const knex = this.databaseService.getKnex();
    
    return knex('users')
      .where('email', email)
      .first();
  }

  async create(createUserDto: any) {
    const knex = this.databaseService.getKnex();
    
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
    
    const [userId] = await knex('users').insert({
      email: createUserDto.email,
      password_hash: hashedPassword,
      role: createUserDto.role || 'user',
      status: createUserDto.status || 'active',
      tg_id: createUserDto.tg_id || null,
      tg_username: createUserDto.tg_username || null,
      created_at: new Date(),
      updated_at: new Date(),
    });

    return this.findOne(userId);
  }

  async update(id: number, updateUserDto: any) {
    const knex = this.databaseService.getKnex();
    
    const user = await this.findOne(id);
    
    const updateData: any = {
      ...updateUserDto,
      updated_at: new Date(),
    };

    // Hash password if provided
    if (updateUserDto.password) {
      updateData.password_hash = await bcrypt.hash(updateUserDto.password, 12);
      delete updateData.password;
    }

    await knex('users')
      .where('id', id)
      .update(updateData);

    return this.findOne(id);
  }

  async remove(id: number) {
    const knex = this.databaseService.getKnex();
    
    const user = await this.findOne(id);
    
    await knex('users')
      .where('id', id)
      .update({
        status: 'banned',
        updated_at: new Date(),
      });

    return { message: 'User banned successfully' };
  }

  async validatePassword(user: any, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password_hash);
  }

  async updatePassword(userId: number, newPassword: string): Promise<void> {
    const knex = this.databaseService.getKnex();

    // Hash the new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the password in database
    await knex('users')
      .where('id', userId)
      .update({
        password_hash: hashedPassword,
        updated_at: new Date(),
      });
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<boolean> {
    const knex = this.databaseService.getKnex();

    // Get user with password hash
    const user = await knex('users')
      .select('id', 'password_hash')
      .where('id', userId)
      .first();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isOldPasswordValid) {
      return false;
    }

    // Update to new password
    await this.updatePassword(userId, newPassword);
    return true;
  }

  async resetPassword(userId: number): Promise<string> {
    // Generate random password
    const newPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    await this.updatePassword(userId, newPassword);

    return newPassword;
  }
}
