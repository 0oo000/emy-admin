import { User, UserRole, UserStatus, CreateUserData, UpdateUserData } from '@/types';
export declare class UserService {
    static createUser(userData: CreateUserData): Promise<User>;
    static findById(id: string): Promise<User | null>;
    static findByEmail(email: string): Promise<User | null>;
    static findByUsername(username: string): Promise<User | null>;
    static findByEmailWithPassword(email: string): Promise<(User & {
        password: string;
    }) | null>;
    static authenticateUser(email: string, password: string): Promise<User>;
    static updateUser(id: string, updateData: UpdateUserData): Promise<User>;
    static updateLastLogin(id: string): Promise<void>;
    static deleteUser(id: string): Promise<void>;
    static getUsers(options?: {
        page?: number;
        limit?: number;
        role?: UserRole;
        status?: UserStatus;
        search?: string;
    }): Promise<{
        users: User[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
//# sourceMappingURL=userService.d.ts.map