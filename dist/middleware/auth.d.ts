import { Request, Response, NextFunction } from 'express';
import { JwtPayload } from '@/utils/jwt';
import { UserRole } from '@/types';
declare global {
    namespace Express {
        interface User extends JwtPayload {
        }
    }
}
export declare function authenticate(req: Request, res: Response, next: NextFunction): void;
export declare function authorize(allowedRoles: UserRole[]): (req: Request, res: Response, next: NextFunction) => void;
export declare function optionalAuthenticate(req: Request, res: Response, next: NextFunction): void;
export declare const adminOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const agentOrAdmin: (req: Request, res: Response, next: NextFunction) => void;
export declare const anyUser: (req: Request, res: Response, next: NextFunction) => void;
export declare function selfOrAdmin(userIdParam?: string): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map