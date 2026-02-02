import { Response as ExpressResponse } from 'express';
import { FinancialAuditService, AuditLogQueryDto } from '../services/financial-audit.service';
export declare class FinancialAuditController {
    private readonly auditService;
    constructor(auditService: FinancialAuditService);
    findAll(query: AuditLogQueryDto): Promise<{
        logs: import("../entities/financial-audit-log.entity").FinancialAuditLog[];
        total: number;
        page: number;
        limit: number;
    }>;
    getStatistics(startDate?: string, endDate?: string): Promise<any>;
    getHighRiskOperations(limit?: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    getDailyOperationCounts(days?: number): Promise<any[]>;
    searchLogs(searchTerm: string, limit?: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    findByEntity(entityType: string, entityId: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    getOperationTimeline(entityType: string, entityId: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    findByUser(userId: number, limit?: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    findByOperator(operatorId: number, limit?: number): Promise<import("../entities/financial-audit-log.entity").FinancialAuditLog[]>;
    getOperatorActivity(operatorId: number, days?: number): Promise<any>;
    exportLogs(query: AuditLogQueryDto, res: ExpressResponse): Promise<void>;
}
//# sourceMappingURL=financial-audit.controller.d.ts.map