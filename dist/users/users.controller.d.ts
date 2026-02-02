import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(query: any): Promise<{
        success: boolean;
        data: {
            users: any[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
                hasNext: boolean;
                hasPrev: boolean;
            };
        };
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: {
            user: any;
        };
    }>;
    update(id: number, updateUserDto: any): Promise<{
        success: boolean;
        data: {
            user: any;
        };
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
//# sourceMappingURL=users.controller.d.ts.map