import { DatabaseService } from '../database/database.service';
import { CreateTicketDto, UpdateTicketDto, CreateTicketMessageDto, TicketFilterDto, TicketSatisfactionDto, BulkTicketActionDto } from './dto/ticket.dto';
import { TelegramService } from './telegram.service';
import { NotificationService } from './notification.service';
export declare class TicketsService {
    private readonly databaseService;
    private readonly telegramService;
    private readonly notificationService;
    private readonly logger;
    constructor(databaseService: DatabaseService, telegramService: TelegramService, notificationService: NotificationService);
    create(createTicketDto: CreateTicketDto, userId: number): Promise<any>;
    findAll(filterDto: TicketFilterDto): Promise<any>;
    findOne(id: number): Promise<any>;
    update(id: number, updateTicketDto: UpdateTicketDto, userId?: number): Promise<any>;
    addMessage(createMessageDto: CreateTicketMessageDto, userId?: number): Promise<any>;
    setSatisfaction(satisfactionDto: TicketSatisfactionDto): Promise<any>;
    bulkAction(bulkActionDto: BulkTicketActionDto, userId: number): Promise<any>;
    getStatistics(): Promise<any>;
    private generateTicketNumber;
    private autoAssignTicket;
    private executeAutomations;
    private evaluateConditions;
    private executeActions;
}
//# sourceMappingURL=tickets.service.d.ts.map