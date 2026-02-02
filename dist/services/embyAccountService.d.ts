import { EmbyAccount, CreateEmbyAccountData, UpdateEmbyAccountData } from '@/types';
export declare class EmbyAccountService {
    static getAccountStats(): Promise<{
        total: number;
        active: number;
        suspended: number;
        expired: number;
    }>;
    static getAllAccounts(page?: number, limit?: number): Promise<{
        accounts: EmbyAccount[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    static getAccountById(accountId: number): Promise<EmbyAccount | null>;
    static getAccountsByUserId(userId: number): Promise<EmbyAccount[]>;
    static createAccount(data: CreateEmbyAccountData): Promise<EmbyAccount>;
    static updateAccount(accountId: number, data: UpdateEmbyAccountData): Promise<EmbyAccount>;
    static deleteAccount(accountId: number): Promise<void>;
    static suspendAccount(accountId: number): Promise<EmbyAccount>;
    static activateAccount(accountId: number): Promise<EmbyAccount>;
    static extendAccount(accountId: number, newExpirationDate: Date): Promise<EmbyAccount>;
    private static generateRandomPassword;
}
//# sourceMappingURL=embyAccountService.d.ts.map