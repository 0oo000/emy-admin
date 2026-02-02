import { User } from '../users/entities/user.entity';
export declare class Ticket {
    id: number;
    ticket_number: string;
    user_id: number;
    subject: string;
    description: string;
    status: string;
    priority: string;
    category: string;
    assigned_to: number;
    first_response_at: Date;
    resolved_at: Date;
    closed_at: Date;
    tags: string[];
    internal_notes: string;
    satisfaction_rating: number;
    satisfaction_feedback: string;
    is_escalated: boolean;
    escalated_at: Date;
    custom_fields: any;
    user: User;
    assignee: User;
    messages: TicketMessage[];
    attachments: TicketAttachment[];
    created_at: Date;
    updated_at: Date;
}
export declare class TicketMessage {
    id: number;
    ticket_id: number;
    user_id: number;
    message: string;
    sender_type: string;
    is_internal: boolean;
    metadata: any;
    read_at: Date;
    ticket: Ticket;
    user: User;
    attachments: TicketAttachment[];
    created_at: Date;
    updated_at: Date;
}
export declare class TicketAttachment {
    id: number;
    ticket_id: number;
    message_id: number;
    filename: string;
    original_name: string;
    mime_type: string;
    file_size: number;
    file_path: string;
    uploaded_by: number;
    ticket: Ticket;
    message: TicketMessage;
    uploader: User;
    created_at: Date;
}
export declare class TicketTemplate {
    id: number;
    name: string;
    subject: string;
    content: string;
    category: string;
    is_active: boolean;
    usage_count: number;
    created_at: Date;
    updated_at: Date;
}
export declare class TicketAutomation {
    id: number;
    name: string;
    description: string;
    conditions: any;
    actions: any;
    is_active: boolean;
    execution_count: number;
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=tickets.entity.d.ts.map