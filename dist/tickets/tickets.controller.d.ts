import { TicketsService } from './tickets.service';
import { TelegramService } from './telegram.service';
import { NotificationService } from './notification.service';
import { CreateTicketDto, UpdateTicketDto, CreateTicketMessageDto, TicketFilterDto, TicketSatisfactionDto, BulkTicketActionDto } from './dto/ticket.dto';
export declare class TicketsController {
    private readonly ticketsService;
    private readonly telegramService;
    private readonly notificationService;
    constructor(ticketsService: TicketsService, telegramService: TelegramService, notificationService: NotificationService);
    create(createTicketDto: CreateTicketDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findAll(filterDto: TicketFilterDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getStatistics(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findOne(id: number, req: any): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: any;
        message: string;
    }>;
    update(id: number, updateTicketDto: UpdateTicketDto, req: any): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: any;
        message: string;
    }>;
    addMessage(id: number, createMessageDto: CreateTicketMessageDto, req: any): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: any;
        message: string;
    }>;
    setSatisfaction(id: number, satisfactionDto: TicketSatisfactionDto, req: any): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: any;
        message: string;
    }>;
    bulkAction(bulkActionDto: BulkTicketActionDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    sendBulkNotification(notificationDto: {
        user_ids: number[];
        subject: string;
        message: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class AdminTicketsController {
    private readonly ticketsService;
    private readonly notificationService;
    constructor(ticketsService: TicketsService, notificationService: NotificationService);
    findAll(filterDto: TicketFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getDashboard(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    assignTicket(id: number, assignedTo: number, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    escalateTicket(id: number, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    closeTicket(id: number, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    reopenTicket(id: number, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class TelegramWebhookController {
    private readonly telegramService;
    constructor(telegramService: TelegramService);
    handleWebhook(update: any): Promise<{
        ok: boolean;
    }>;
}
//# sourceMappingURL=tickets.controller.d.ts.map