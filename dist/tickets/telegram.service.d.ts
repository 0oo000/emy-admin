import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
export declare class TelegramService {
    private readonly httpService;
    private readonly configService;
    private readonly databaseService;
    private readonly logger;
    private readonly botToken;
    private readonly baseUrl;
    constructor(httpService: HttpService, configService: ConfigService, databaseService: DatabaseService);
    notifyNewTicket(ticketId: number, adminId: number): Promise<void>;
    notifyTicketReply(ticketId: number, adminId: number): Promise<void>;
    notifyTicketAssigned(ticketId: number, adminId: number): Promise<void>;
    handleCallback(callbackQuery: any): Promise<void>;
    handleTextMessage(message: any): Promise<void>;
    private handleReplyAction;
    private handleAcceptAction;
    private handleProgressAction;
    private handleTransferAction;
    private handleQuickReplyAction;
    private handleViewAction;
    private handleRejectAction;
    private handleCommand;
    private sendWelcomeMessage;
    private sendHelpMessage;
    private sendMyTickets;
    private sendTicketStats;
    private sendMessage;
    private answerCallbackQuery;
    private getPriorityEmoji;
    private handleTicketReply;
}
//# sourceMappingURL=telegram.service.d.ts.map