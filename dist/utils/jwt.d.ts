import { User } from '@/types';
export interface JwtPayload {
    userId: string;
    email: string;
    role: string;
    type: 'access' | 'refresh';
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}
export declare function generateAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): string;
export declare function generateRefreshToken(user: Pick<User, 'id' | 'email' | 'role'>): string;
export declare function generateTokenPair(user: Pick<User, 'id' | 'email' | 'role'>): TokenPair;
export declare function verifyToken(token: string): JwtPayload;
export declare function extractTokenFromHeader(authHeader: string | undefined): string | null;
export declare function isTokenExpired(token: string): boolean;
export declare function decodeTokenUnsafe(token: string): any;
//# sourceMappingURL=jwt.d.ts.map