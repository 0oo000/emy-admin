import { Repository } from 'typeorm';
import { FinancialAuditLog, FinancialAuditOperationType } from '../entities/financial-audit-log.entity';
export interface CreateAuditLogDto {
    operation_type: FinancialAuditOperationType;
    entity_type: string;
    entity_id: number;
    user_id?: number;
    operator_id: number;
    before_data?: any;
    after_data?: any;
    changes?: any;
    ip_address?: string;
    user_agent?: string;
}
export interface AuditLogQueryDto {
    operation_type?: FinancialAuditOperationType;
    entity_type?: string;
    entity_id?: number;
    user_id?: number;
    operator_id?: number;
    start_date?: Date;
    end_date?: Date;
    risk_level?: 'low' | 'medium' | 'high';
    page?: number;
    limit?: number;
}
export declare class FinancialAuditService {
    private auditLogRepository;
    constructor(auditLogRepository: Repository<FinancialAuditLog>);
    log(createDto: CreateAuditLogDto): Promise<FinancialAuditLog>;
    findAll(query?: AuditLogQueryDto): Promise<{
        logs: FinancialAuditLog[];
        total: number;
        page: number;
        limit: number;
    }>;
    findByEntity(entity_type: string, entity_id: number): Promise<FinancialAuditLog[]>;
    findByUser(user_id: number, limit?: number): Promise<FinancialAuditLog[]>;
    findByOperator(operator_id: number, limit?: number): Promise<FinancialAuditLog[]>;
    getStatistics(start_date?: Date, end_date?: Date): Promise<any>;
    getRecentHighRiskOperations(limit?: number): Promise<FinancialAuditLog[]>;
    getOperationTimeline(entity_type: string, entity_id: number): Promise<FinancialAuditLog[]>;
    searchLogs(searchTerm: string, limit?: number): Promise<FinancialAuditLog[]>;
    getDailyOperationCounts(days?: number): Promise<any[]>;
    getOperatorActivity(operator_id: number, days?: number): Promise<any>;
    exportLogs(query?: AuditLogQueryDto): Promise<FinancialAuditLog[]>;
}
//# sourceMappingURL=financial-audit.service.d.ts.map