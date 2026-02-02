import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
export interface CustomerServiceMessage {
    name: string;
    contact: string;
    message: string;
    session_id?: string;
}
export declare class CustomerServiceService {
    private readonly httpService;
    private readonly configService;
    private readonly databaseService;
    private readonly logger;
    private readonly botToken;
    private readonly baseUrl;
    private readonly adminChatId;
    constructor(httpService: HttpService, configService: ConfigService, databaseService: DatabaseService);
    getActiveCustomerServices(): Promise<any[]>;
    sendMessageToTelegram(messageData: CustomerServiceMessage): Promise<any>;
    getSessionHistory(sessionId: string): Promise<any[]>;
    handleTelegramCallback(callbackQuery: any): Promise<void>;
    private markMessageAsDone;
    private sendTelegramMessage;
    private answerCallbackQuery;
    private generateSessionId;
    getStatistics(days?: number): Promise<any>;
    upsertCustomerServiceConfig(configData: any): Promise<any>;
    getAllCustomerServices(): Promise<any[]>;
    updateCustomerService(id: number, updateData: any): Promise<any>;
    deleteCustomerService(id: number): Promise<void>;
}
//# sourceMappingURL=customer-service.service.d.ts.map