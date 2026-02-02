import { DatabaseService } from '../database/database.service';
export declare class UsersService {
    private readonly databaseService;
    constructor(databaseService: DatabaseService);
    findAll(query?: any): Promise<{
        users: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: number): Promise<any>;
    findByEmail(email: string): Promise<any>;
    create(createUserDto: any): Promise<any>;
    update(id: number, updateUserDto: any): Promise<any>;
    remove(id: number): Promise<{
        message: string;
    }>;
    validatePassword(user: any, password: string): Promise<boolean>;
    updatePassword(userId: number, newPassword: string): Promise<void>;
    changePassword(userId: number, oldPassword: string, newPassword: string): Promise<boolean>;
    resetPassword(userId: number): Promise<string>;
}
//# sourceMappingURL=users.service.d.ts.map