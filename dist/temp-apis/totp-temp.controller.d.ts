export declare class TotpTempController {
    getTotpData(): {
        data: any[];
        total: number;
    };
    generateTotp(data: any): {
        success: boolean;
        secret: string;
        qrCode: string;
    };
    verifyTotp(data: any): {
        success: boolean;
        message: string;
    };
    deleteTotp(id: string): {
        success: boolean;
        message: string;
    };
}
//# sourceMappingURL=totp-temp.controller.d.ts.map