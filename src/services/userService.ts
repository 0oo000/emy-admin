import { db } from '@/config/database';
import { User, UserRole, UserStatus, CreateUserData, UpdateUserData } from '@/types';
import { hashPassword, comparePassword, validatePasswordStrength } from '@/utils/password';
import { logger } from '@/config/logger';
import { v4 as uuidv4 } from 'uuid';

export class UserService {
  /**
   * Create a new user
   */
  static async createUser(userData: CreateUserData): Promise<User> {
    const { email, password, username, role = UserRole.USER } = userData;

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
    }

    // Check if user already exists
    const existingUser = await this.findByEmail(email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Check if username is taken
    if (username) {
      const existingUsername = await this.findByUsername(username);
      if (existingUsername) {
        throw new Error('Username is already taken');
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const userId = uuidv4();
    const now = new Date();

    const [insertId] = await db('users').insert({
      id: userId,
      email,
      password: hashedPassword,
      username: username || null,
      role,
      status: UserStatus.ACTIVE,
      created_at: now,
      updated_at: now
    });

    logger.info('User created successfully', { userId, email, role });

    // Return the created user (without password)
    const user = await this.findById(userId);
    if (!user) {
      throw new Error('Failed to retrieve created user');
    }

    return user;
  }

  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<User | null> {
    const users = await db('users')
      .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
      .where('id', id)
      .limit(1);

    return users[0] || null;
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<User | null> {
    const users = await db('users')
      .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
      .where('email', email)
      .limit(1);

    return users[0] || null;
  }

  /**
   * Find user by username
   */
  static async findByUsername(username: string): Promise<User | null> {
    const users = await db('users')
      .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
      .where('username', username)
      .limit(1);

    return users[0] || null;
  }

  /**
   * Find user by email with password (for authentication)
   */
  static async findByEmailWithPassword(email: string): Promise<(User & { password: string }) | null> {
    const users = await db('users')
      .select('*')
      .where('email', email)
      .limit(1);

    return users[0] || null;
  }

  /**
   * Authenticate user with email and password
   */
  static async authenticateUser(email: string, password: string): Promise<User> {
    const user = await this.findByEmailWithPassword(email);
    
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new Error('Account is not active');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    await this.updateLastLogin(user.id);

    logger.info('User authenticated successfully', { userId: user.id, email });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Update user data
   */
  static async updateUser(id: string, updateData: UpdateUserData): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    const updateFields: any = {
      updated_at: new Date()
    };

    // Handle username update
    if (updateData.username !== undefined) {
      if (updateData.username && updateData.username !== user.username) {
        const existingUsername = await this.findByUsername(updateData.username);
        if (existingUsername && existingUsername.id !== id) {
          throw new Error('Username is already taken');
        }
      }
      updateFields.username = updateData.username || null;
    }

    // Handle email update
    if (updateData.email && updateData.email !== user.email) {
      const existingEmail = await this.findByEmail(updateData.email);
      if (existingEmail && existingEmail.id !== id) {
        throw new Error('Email is already taken');
      }
      updateFields.email = updateData.email;
    }

    // Handle password update
    if (updateData.password) {
      const passwordValidation = validatePasswordStrength(updateData.password);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }
      updateFields.password = await hashPassword(updateData.password);
    }

    // Handle role update (admin only)
    if (updateData.role !== undefined) {
      updateFields.role = updateData.role;
    }

    // Handle status update (admin only)
    if (updateData.status !== undefined) {
      updateFields.status = updateData.status;
    }

    await db('users').where('id', id).update(updateFields);

    logger.info('User updated successfully', { userId: id, updatedFields: Object.keys(updateFields) });

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new Error('Failed to retrieve updated user');
    }

    return updatedUser;
  }

  /**
   * Update last login timestamp
   */
  static async updateLastLogin(id: string): Promise<void> {
    await db('users').where('id', id).update({
      last_login: new Date()
    });
  }

  /**
   * Delete user (soft delete by setting status to DELETED)
   */
  static async deleteUser(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    await db('users').where('id', id).update({
      status: UserStatus.DELETED,
      updated_at: new Date()
    });

    logger.info('User deleted successfully', { userId: id });
  }

  /**
   * Get users with pagination and filters
   */
  static async getUsers(options: {
    page?: number;
    limit?: number;
    role?: UserRole;
    status?: UserStatus;
    search?: string;
  } = {}): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 20, role, status, search } = options;
    const offset = (page - 1) * limit;

    let query = db('users')
      .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at');

    // Apply filters
    if (role) {
      query = query.where('role', role);
    }

    if (status) {
      query = query.where('status', status);
    }

    if (search) {
      query = query.where(function() {
        this.where('email', 'like', `%${search}%`)
          .orWhere('username', 'like', `%${search}%`);
      });
    }

    // Get total count
    const totalQuery = query.clone();
    const [{ count }] = await totalQuery.count('* as count');
    const total = parseInt(count as string);

    // Get paginated results
    const users = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
}
