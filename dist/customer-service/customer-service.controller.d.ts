import { CustomerServiceService } from './customer-service.service';
export declare class CustomerServiceController {
    private readonly customerServiceService;
    constructor(customerServiceService: CustomerServiceService);
    getActiveServices(): Promise<{
        success: boolean;
        data: any[];
        message: string;
    }>;
    sendMessage(messageData: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getSessionHistory(sessionId: string): Promise<{
        success: boolean;
        data: any[];
        message: string;
    }>;
    getStatistics(days?: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
}
export declare class AdminCustomerServiceController {
    private readonly customerServiceService;
    constructor(customerServiceService: CustomerServiceService);
    getAllServices(): Promise<{
        success: boolean;
        data: any[];
        message: string;
    }>;
    upsertService(configData: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    updateService(id: number, updateData: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    deleteService(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class CustomerServiceWebhookController {
    private readonly customerServiceService;
    constructor(customerServiceService: CustomerServiceService);
    handleWebhook(update: any): Promise<{
        ok: boolean;
    }>;
}
//# sourceMappingURL=customer-service.controller.d.ts.map