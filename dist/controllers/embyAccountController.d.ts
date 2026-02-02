import { Request, Response } from 'express';
export declare class EmbyAccountController {
    static testEmbyConnection(req: Request, res: Response): Promise<void>;
    static getAccountStats(req: Request, res: Response): Promise<void>;
    static getAllAccounts(req: Request, res: Response): Promise<void>;
    static getAccountById(req: Request, res: Response): Promise<void>;
    static createAccount(req: Request, res: Response): Promise<void>;
    static updateAccount(req: Request, res: Response): Promise<void>;
    static deleteAccount(req: Request, res: Response): Promise<void>;
    static suspendAccount(req: Request, res: Response): Promise<void>;
    static activateAccount(req: Request, res: Response): Promise<void>;
    static getAccountsByUserId(req: Request, res: Response): Promise<void>;
    static extendAccountExpiration(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=embyAccountController.d.ts.map