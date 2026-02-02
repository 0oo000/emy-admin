import { AuthService } from './auth.service';
declare class RegisterDto {
    username: string;
    email: string;
    password: string;
    role?: string;
}
declare class RefreshTokenDto {
    refreshToken: string;
}
declare class ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        success: boolean;
        data: {
            user: {
                id: any;
                email: any;
                role: any;
                status: any;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
            };
        };
        message: string;
    }>;
    login(req: any): Promise<{
        success: boolean;
        data: {
            user: {
                id: any;
                email: any;
                role: any;
                status: any;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
            };
        };
        message: string;
    }>;
    refresh(refreshDto: RefreshTokenDto): Promise<{
        success: boolean;
        data: {
            user: {
                id: any;
                email: any;
                role: any;
                status: any;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
            };
        };
        message: string;
    }>;
    getProfile(req: any): Promise<{
        success: boolean;
        data: {
            user: any;
        };
        message: string;
    }>;
    logout(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(req: any, changePasswordDto: ChangePasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
}
export {};
//# sourceMappingURL=auth.controller.d.ts.map