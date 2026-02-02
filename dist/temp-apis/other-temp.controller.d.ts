export declare class EmbyClustersController {
    getClusters(): {
        clusters: any[];
        total: number;
    };
}
export declare class ImportTasksController {
    getTasks(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
}
export declare class ViolationsController {
    getViolations(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
}
export declare class AlertsController {
    getAlerts(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
}
export declare class NotificationsController {
    getNotifications(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
}
export declare class MailConfigController {
    getConfig(): {
        host: string;
        port: number;
        secure: boolean;
        user: string;
        from: string;
    };
}
export declare class StatisticsController {
    getOverview(): {
        totalUsers: number;
        activeUsers: number;
        totalOrders: number;
        totalRevenue: number;
    };
}
export declare class AgentsController {
    getAgents(): {
        agents: any[];
        total: number;
    };
    getStats(): {
        totalAgents: number;
        totalCommission: number;
        pendingWithdrawals: number;
        todayRegistrations: number;
    };
    getLevels(): {
        levels: any[];
        total: number;
    };
    getCommissions(page?: number, limit?: number): {
        commissions: any[];
        total: number;
        page: number;
        limit: number;
    };
    getWithdrawals(page?: number, limit?: number): {
        withdrawals: any[];
        total: number;
        page: number;
        limit: number;
    };
}
export declare class AutomationController {
    getOverview(): {
        totalJobs: number;
        activeJobs: number;
        totalTemplates: number;
        queueSize: number;
    };
    getJobs(): {
        jobs: any[];
        total: number;
    };
    createJob(data: any): {
        success: boolean;
        message: string;
    };
    getTemplates(): {
        templates: any[];
        total: number;
    };
    getQueue(page?: number, limit?: number): {
        notifications: any[];
        total: number;
        page: number;
        limit: number;
    };
    getEmailConfigs(): {
        configs: any[];
        total: number;
    };
    getStats(): {
        totalJobs: number;
        successRate: number;
        avgExecutionTime: number;
    };
}
export declare class ReportsController {
    getUserGrowth(): {
        data: any[];
        total: number;
    };
    getRevenue(): {
        data: any[];
        total: number;
    };
    getServerPerformance(): {
        data: any[];
        total: number;
    };
    getAgentCommission(): {
        data: any[];
        total: number;
    };
}
export declare class SecurityTotpController {
    getTotpUsers(): {
        users: any[];
        total: number;
    };
    getTotpStatistics(): {
        totalUsers: number;
        enabledUsers: number;
        disabledUsers: number;
    };
}
//# sourceMappingURL=other-temp.controller.d.ts.map