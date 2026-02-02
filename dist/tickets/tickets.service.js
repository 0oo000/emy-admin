"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TicketsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const telegram_service_1 = require("./telegram.service");
const notification_service_1 = require("./notification.service");
const type_helpers_1 = require("../utils/type-helpers");
let TicketsService = TicketsService_1 = class TicketsService {
    constructor(databaseService, telegramService, notificationService) {
        this.databaseService = databaseService;
        this.telegramService = telegramService;
        this.notificationService = notificationService;
        this.logger = new common_1.Logger(TicketsService_1.name);
    }
    async create(createTicketDto, userId) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const ticketNumber = await this.generateTicketNumber();
            const [ticketId] = await trx('tickets').insert({
                ticket_number: ticketNumber,
                user_id: userId,
                subject: createTicketDto.subject,
                description: createTicketDto.description,
                priority: createTicketDto.priority || 'normal',
                category: createTicketDto.category || 'general',
                tags: JSON.stringify(createTicketDto.tags || []),
                custom_fields: createTicketDto.custom_fields ? JSON.stringify(createTicketDto.custom_fields) : null,
                status: 'open'
            });
            await trx('ticket_messages').insert({
                ticket_id: ticketId,
                user_id: userId,
                message: createTicketDto.description,
                sender_type: 'user'
            });
            const assignedTo = await this.autoAssignTicket(createTicketDto.category);
            if (assignedTo) {
                await trx('tickets')
                    .where('id', ticketId)
                    .update({ assigned_to: assignedTo });
            }
            await trx.commit();
            await this.notificationService.sendTicketCreatedNotification(ticketId, userId, assignedTo);
            if (assignedTo) {
                await this.telegramService.notifyNewTicket(ticketId, assignedTo);
            }
            await this.executeAutomations('ticket_created', { ticket_id: ticketId });
            return {
                ticket_id: ticketId,
                ticket_number: ticketNumber,
                status: 'open',
                assigned_to: assignedTo
            };
        }
        catch (error) {
            await trx.rollback();
            this.logger.error(`创建工单失败: ${error.message}`);
            throw error;
        }
    }
    async findAll(filterDto) {
        const knex = this.databaseService.getKnex();
        let query = knex('tickets')
            .select([
            'tickets.*',
            'users.email as user_email',
            'assignee.email as assignee_email',
            knex.raw('COUNT(ticket_messages.id) as message_count'),
            knex.raw('MAX(ticket_messages.created_at) as last_message_at')
        ])
            .leftJoin('users', 'tickets.user_id', 'users.id')
            .leftJoin('users as assignee', 'tickets.assigned_to', 'assignee.id')
            .leftJoin('ticket_messages', 'tickets.id', 'ticket_messages.ticket_id')
            .groupBy([
            'tickets.id',
            'tickets.ticket_number',
            'tickets.user_id',
            'tickets.subject',
            'tickets.description',
            'tickets.status',
            'tickets.priority',
            'tickets.category',
            'tickets.assigned_to',
            'tickets.created_at',
            'tickets.updated_at',
            'users.email',
            'assignee.email'
        ]);
        if (filterDto.status) {
            query = query.where('tickets.status', filterDto.status);
        }
        if (filterDto.priority) {
            query = query.where('tickets.priority', filterDto.priority);
        }
        if (filterDto.category) {
            query = query.where('tickets.category', filterDto.category);
        }
        if (filterDto.assigned_to) {
            query = query.where('tickets.assigned_to', filterDto.assigned_to);
        }
        if (filterDto.user_id) {
            query = query.where('tickets.user_id', filterDto.user_id);
        }
        if (filterDto.search) {
            query = query.where(function () {
                this.where('tickets.subject', 'like', `%${filterDto.search}%`)
                    .orWhere('tickets.description', 'like', `%${filterDto.search}%`)
                    .orWhere('tickets.ticket_number', 'like', `%${filterDto.search}%`);
            });
        }
        if (filterDto.created_from) {
            query = query.where('tickets.created_at', '>=', filterDto.created_from);
        }
        if (filterDto.created_to) {
            query = query.where('tickets.created_at', '<=', filterDto.created_to);
        }
        if (filterDto.is_escalated !== undefined) {
            query = query.where('tickets.is_escalated', filterDto.is_escalated);
        }
        if (filterDto.tags && filterDto.tags.length > 0) {
            query = query.where(function () {
                filterDto.tags.forEach(tag => {
                    this.orWhere('tickets.tags', 'like', `%"${tag}"%`);
                });
            });
        }
        const page = filterDto.page || 1;
        const limit = filterDto.limit || 20;
        const offset = (page - 1) * limit;
        const totalQuery = query.clone().clearSelect().clearGroup().count('tickets.id as total');
        const [{ total }] = await totalQuery;
        const tickets = await query
            .orderBy('tickets.created_at', 'desc')
            .limit(limit)
            .offset(offset);
        return {
            tickets: tickets.map(ticket => ({
                ...ticket,
                tags: ticket.tags ? JSON.parse(ticket.tags) : [],
                custom_fields: ticket.custom_fields ? JSON.parse(ticket.custom_fields) : null
            })),
            pagination: {
                page,
                limit,
                total: (0, type_helpers_1.toNumber)(total),
                pages: Math.ceil((0, type_helpers_1.toNumber)(total) / limit)
            }
        };
    }
    async findOne(id) {
        const knex = this.databaseService.getKnex();
        const ticket = await knex('tickets')
            .select([
            'tickets.*',
            'users.email as user_email',
            'users.username as username',
            'assignee.email as assignee_email'
        ])
            .leftJoin('users', 'tickets.user_id', 'users.id')
            .leftJoin('users as assignee', 'tickets.assigned_to', 'assignee.id')
            .where('tickets.id', id)
            .first();
        if (!ticket) {
            throw new common_1.NotFoundException(`工单 ${id} 不存在`);
        }
        const messages = await knex('ticket_messages')
            .select([
            'ticket_messages.*',
            'users.email as user_email',
            'users.username as username'
        ])
            .leftJoin('users', 'ticket_messages.user_id', 'users.id')
            .where('ticket_messages.ticket_id', id)
            .orderBy('ticket_messages.created_at', 'asc');
        const attachments = await knex('ticket_attachments')
            .select([
            'ticket_attachments.*',
            'users.email as uploader_email'
        ])
            .leftJoin('users', 'ticket_attachments.uploaded_by', 'users.id')
            .where('ticket_attachments.ticket_id', id);
        return {
            ...ticket,
            tags: ticket.tags ? JSON.parse(ticket.tags) : [],
            custom_fields: ticket.custom_fields ? JSON.parse(ticket.custom_fields) : null,
            messages: messages.map(msg => ({
                ...msg,
                metadata: msg.metadata ? JSON.parse(msg.metadata) : null
            })),
            attachments
        };
    }
    async update(id, updateTicketDto, userId) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const ticket = await trx('tickets').where('id', id).first();
            if (!ticket) {
                throw new common_1.NotFoundException(`工单 ${id} 不存在`);
            }
            const updateData = { ...updateTicketDto };
            if (updateTicketDto.tags) {
                updateData.tags = JSON.stringify(updateTicketDto.tags);
            }
            if (updateTicketDto.custom_fields) {
                updateData.custom_fields = JSON.stringify(updateTicketDto.custom_fields);
            }
            if (updateTicketDto.status && updateTicketDto.status !== ticket.status) {
                if (updateTicketDto.status === 'resolved' && !ticket.resolved_at) {
                    updateData.resolved_at = new Date();
                }
                if (updateTicketDto.status === 'closed' && !ticket.closed_at) {
                    updateData.closed_at = new Date();
                }
            }
            if (updateTicketDto.assigned_to && updateTicketDto.assigned_to !== ticket.assigned_to) {
                await trx('ticket_messages').insert({
                    ticket_id: id,
                    user_id: userId,
                    message: `工单已分配给 ${updateTicketDto.assigned_to}`,
                    sender_type: 'system'
                });
                await this.telegramService.notifyTicketAssigned(id, updateTicketDto.assigned_to);
            }
            await trx('tickets').where('id', id).update(updateData);
            await trx.commit();
            await this.executeAutomations('ticket_updated', {
                ticket_id: id,
                changes: updateTicketDto
            });
            return { message: '工单更新成功' };
        }
        catch (error) {
            await trx.rollback();
            throw error;
        }
    }
    async addMessage(createMessageDto, userId) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const ticket = await trx('tickets').where('id', createMessageDto.ticket_id).first();
            if (!ticket) {
                throw new common_1.NotFoundException(`工单 ${createMessageDto.ticket_id} 不存在`);
            }
            const [messageId] = await trx('ticket_messages').insert({
                ticket_id: createMessageDto.ticket_id,
                user_id: userId,
                message: createMessageDto.message,
                sender_type: createMessageDto.sender_type || 'user',
                is_internal: createMessageDto.is_internal || false,
                metadata: createMessageDto.metadata ? JSON.stringify(createMessageDto.metadata) : null
            });
            const newStatus = createMessageDto.sender_type === 'admin' ? 'waiting_user' : 'waiting_admin';
            await trx('tickets')
                .where('id', createMessageDto.ticket_id)
                .update({
                status: newStatus,
                first_response_at: ticket.first_response_at || (createMessageDto.sender_type === 'admin' ? new Date() : null)
            });
            await trx.commit();
            if (createMessageDto.sender_type === 'admin') {
                await this.notificationService.sendTicketReplyNotification(createMessageDto.ticket_id, ticket.user_id);
            }
            else {
                if (ticket.assigned_to) {
                    await this.telegramService.notifyTicketReply(createMessageDto.ticket_id, ticket.assigned_to);
                }
            }
            return { message_id: messageId };
        }
        catch (error) {
            await trx.rollback();
            throw error;
        }
    }
    async setSatisfaction(satisfactionDto) {
        const knex = this.databaseService.getKnex();
        const ticket = await knex('tickets').where('id', satisfactionDto.ticket_id).first();
        if (!ticket) {
            throw new common_1.NotFoundException(`工单 ${satisfactionDto.ticket_id} 不存在`);
        }
        await knex('tickets')
            .where('id', satisfactionDto.ticket_id)
            .update({
            satisfaction_rating: satisfactionDto.rating,
            satisfaction_feedback: satisfactionDto.feedback
        });
        return { message: '满意度评价提交成功' };
    }
    async bulkAction(bulkActionDto, userId) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const { ticket_ids, action, value } = bulkActionDto;
            switch (action) {
                case 'assign':
                    await trx('tickets')
                        .whereIn('id', ticket_ids)
                        .update({ assigned_to: value });
                    break;
                case 'status_change':
                    const updateData = { status: value };
                    if (value === 'resolved')
                        updateData.resolved_at = new Date();
                    if (value === 'closed')
                        updateData.closed_at = new Date();
                    await trx('tickets')
                        .whereIn('id', ticket_ids)
                        .update(updateData);
                    break;
                case 'priority_change':
                    await trx('tickets')
                        .whereIn('id', ticket_ids)
                        .update({ priority: value });
                    break;
                case 'add_tags':
                    const tickets = await trx('tickets').whereIn('id', ticket_ids).select('id', 'tags');
                    for (const ticket of tickets) {
                        const currentTags = ticket.tags ? JSON.parse(ticket.tags) : [];
                        const newTags = [...new Set([...currentTags, ...value])];
                        await trx('tickets')
                            .where('id', ticket.id)
                            .update({ tags: JSON.stringify(newTags) });
                    }
                    break;
                case 'remove_tags':
                    const ticketsForRemove = await trx('tickets').whereIn('id', ticket_ids).select('id', 'tags');
                    for (const ticket of ticketsForRemove) {
                        const currentTags = ticket.tags ? JSON.parse(ticket.tags) : [];
                        const newTags = currentTags.filter(tag => !value.includes(tag));
                        await trx('tickets')
                            .where('id', ticket.id)
                            .update({ tags: JSON.stringify(newTags) });
                    }
                    break;
                case 'close':
                    await trx('tickets')
                        .whereIn('id', ticket_ids)
                        .update({
                        status: 'closed',
                        closed_at: new Date()
                    });
                    break;
                default:
                    throw new common_1.BadRequestException(`不支持的批量操作: ${action}`);
            }
            for (const ticketId of ticket_ids) {
                await trx('ticket_messages').insert({
                    ticket_id: ticketId,
                    user_id: userId,
                    message: `批量操作: ${action} - ${JSON.stringify(value)}`,
                    sender_type: 'system'
                });
            }
            await trx.commit();
            return {
                affected_tickets: ticket_ids.length,
                action,
                value
            };
        }
        catch (error) {
            await trx.rollback();
            throw error;
        }
    }
    async getStatistics() {
        const knex = this.databaseService.getKnex();
        const totalTickets = await knex('tickets').count('id as count').first();
        const openTickets = await knex('tickets').where('status', 'open').count('id as count').first();
        const inProgressTickets = await knex('tickets').where('status', 'in_progress').count('id as count').first();
        const resolvedTickets = await knex('tickets').where('status', 'resolved').count('id as count').first();
        const priorityStats = await knex('tickets')
            .select('priority')
            .count('id as count')
            .groupBy('priority');
        const categoryStats = await knex('tickets')
            .select('category')
            .count('id as count')
            .groupBy('category');
        const responseTimeStats = await knex('tickets')
            .select(knex.raw('AVG(TIMESTAMPDIFF(HOUR, created_at, first_response_at)) as avg_response_time'), knex.raw('MIN(TIMESTAMPDIFF(HOUR, created_at, first_response_at)) as min_response_time'), knex.raw('MAX(TIMESTAMPDIFF(HOUR, created_at, first_response_at)) as max_response_time'))
            .whereNotNull('first_response_at')
            .first();
        const resolutionTimeStats = await knex('tickets')
            .select(knex.raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_resolution_time'), knex.raw('MIN(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as min_resolution_time'), knex.raw('MAX(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as max_resolution_time'))
            .whereNotNull('resolved_at')
            .first();
        const satisfactionStats = await knex('tickets')
            .select(knex.raw('AVG(satisfaction_rating) as avg_rating'), knex.raw('COUNT(satisfaction_rating) as rated_count'))
            .whereNotNull('satisfaction_rating')
            .first();
        return {
            overview: {
                total: (0, type_helpers_1.toNumber)(totalTickets.count),
                open: (0, type_helpers_1.toNumber)(openTickets.count),
                in_progress: (0, type_helpers_1.toNumber)(inProgressTickets.count),
                resolved: (0, type_helpers_1.toNumber)(resolvedTickets.count)
            },
            by_priority: priorityStats.map(stat => ({
                priority: stat.priority,
                count: parseInt(stat.count)
            })),
            by_category: categoryStats.map(stat => ({
                category: stat.category,
                count: parseInt(stat.count)
            })),
            response_time: {
                average_hours: parseFloat(responseTimeStats.avg_response_time || 0),
                min_hours: parseFloat(responseTimeStats.min_response_time || 0),
                max_hours: parseFloat(responseTimeStats.max_response_time || 0)
            },
            resolution_time: {
                average_hours: parseFloat(resolutionTimeStats.avg_resolution_time || 0),
                min_hours: parseFloat(resolutionTimeStats.min_resolution_time || 0),
                max_hours: parseFloat(resolutionTimeStats.max_resolution_time || 0)
            },
            satisfaction: {
                average_rating: parseFloat(satisfactionStats.avg_rating || 0),
                rated_count: (0, type_helpers_1.toNumber)(satisfactionStats.rated_count || 0)
            }
        };
    }
    async generateTicketNumber() {
        const knex = this.databaseService.getKnex();
        const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const lastTicket = await knex('tickets')
            .where('ticket_number', 'like', `TK${today}%`)
            .orderBy('ticket_number', 'desc')
            .first();
        let sequence = 1;
        if (lastTicket) {
            const lastSequence = parseInt(lastTicket.ticket_number.slice(-4));
            sequence = lastSequence + 1;
        }
        return `TK${today}${sequence.toString().padStart(4, '0')}`;
    }
    async autoAssignTicket(category) {
        const knex = this.databaseService.getKnex();
        const categoryAssignments = {
            'technical': 'tech_support',
            'billing': 'billing_support',
            'account': 'account_manager',
            'general': 'general_support',
            'complaint': 'complaint_handler'
        };
        const role = categoryAssignments[category] || 'general_support';
        const admin = await knex('users')
            .where('role', 'admin')
            .where('status', 'active')
            .orderByRaw('RAND()')
            .first();
        return admin ? admin.id : null;
    }
    async executeAutomations(trigger, data) {
        const knex = this.databaseService.getKnex();
        const automations = await knex('ticket_automations')
            .where('is_active', true);
        for (const automation of automations) {
            try {
                const conditions = JSON.parse(automation.conditions);
                const actions = JSON.parse(automation.actions);
                if (this.evaluateConditions(conditions, trigger, data)) {
                    await this.executeActions(actions, data);
                    await knex('ticket_automations')
                        .where('id', automation.id)
                        .increment('execution_count', 1);
                }
            }
            catch (error) {
                this.logger.error(`自动化规则执行失败 ${automation.id}: ${error.message}`);
            }
        }
    }
    evaluateConditions(conditions, trigger, data) {
        if (conditions.trigger && conditions.trigger !== trigger) {
            return false;
        }
        return true;
    }
    async executeActions(actions, data) {
        for (const action of actions) {
            switch (action.type) {
                case 'assign':
                    break;
                case 'notify':
                    break;
                case 'escalate':
                    break;
            }
        }
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = TicketsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        telegram_service_1.TelegramService,
        notification_service_1.NotificationService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map