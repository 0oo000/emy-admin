export declare class CreateTicketDto {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
    tags?: string[];
    custom_fields?: any;
}
export declare class UpdateTicketDto {
    subject?: string;
    description?: string;
    status?: string;
    priority?: string;
    category?: string;
    assigned_to?: number;
    tags?: string[];
    internal_notes?: string;
    is_escalated?: boolean;
    custom_fields?: any;
}
export declare class CreateTicketMessageDto {
    ticket_id: number;
    message: string;
    sender_type?: string;
    is_internal?: boolean;
    metadata?: any;
}
export declare class TicketFilterDto {
    status?: string;
    priority?: string;
    category?: string;
    assigned_to?: number;
    user_id?: number;
    search?: string;
    created_from?: string;
    created_to?: string;
    tags?: string[];
    is_escalated?: boolean;
    page?: number;
    limit?: number;
}
export declare class TicketSatisfactionDto {
    ticket_id: number;
    rating: number;
    feedback?: string;
}
export declare class CreateTicketTemplateDto {
    name: string;
    subject: string;
    content: string;
    category?: string;
    is_active?: boolean;
}
export declare class UpdateTicketTemplateDto {
    name?: string;
    subject?: string;
    content?: string;
    category?: string;
    is_active?: boolean;
}
export declare class CreateTicketAutomationDto {
    name: string;
    description?: string;
    conditions: any;
    actions: any;
    is_active?: boolean;
}
export declare class UpdateTicketAutomationDto {
    name?: string;
    description?: string;
    conditions?: any;
    actions?: any;
    is_active?: boolean;
}
export declare class BulkTicketActionDto {
    ticket_ids: number[];
    action: string;
    value?: any;
}
//# sourceMappingURL=ticket.dto.d.ts.map