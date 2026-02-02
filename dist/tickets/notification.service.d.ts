import { DatabaseService } from '../database/database.service';
import { ConfigService } from '@nestjs/config';
export declare class NotificationService {
    private readonly databaseService;
    private readonly configService;
    private readonly logger;
    private transporter;
    constructor(databaseService: DatabaseService, configService: ConfigService);
    private initializeEmailTransporter;
    sendTicketCreatedNotification(ticketId: number, userId: number, assignedTo?: number): Promise<void>;
    sendTicketReplyNotification(ticketId: number, userId: number): Promise<void>;
    sendTicketStatusChangeNotification(ticketId: number, oldStatus: string, newStatus: string): Promise<void>;
    sendTicketEscalationNotification(ticketId: number): Promise<void>;
    sendSatisfactionSurvey(ticketId: number): Promise<void>;
    sendBulkNotification(userIds: number[], subject: string, message: string): Promise<void>;
    private sendEmailToUser;
    private sendEmailToAdmin;
    private getEmailTemplate;
    private logNotification;
}
//# sourceMappingURL=notification.service.d.ts.map