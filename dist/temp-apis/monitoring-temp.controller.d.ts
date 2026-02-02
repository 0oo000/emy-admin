export declare class MonitoringTempController {
    getOverview(): {
        audit: {
            total: number;
            pending: number;
            completed: number;
            failed: number;
        };
        violations: {
            total: number;
            today: number;
            resolved: number;
            pending: number;
        };
        imports: {
            total: number;
            success: number;
            failed: number;
            pending: number;
        };
        alerts: {
            total: number;
            critical: number;
            warning: number;
            info: number;
        };
        metrics: {
            cpu: number;
            memory: number;
            disk: number;
            network: number;
        };
    };
    getAudits(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
    getViolations(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
    getImportJobs(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
    getAlerts(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
    getEmbyServers(): {
        data: any[];
        total: number;
    };
    getMetrics(page?: number, limit?: number): {
        data: any[];
        total: number;
        page: number;
        limit: number;
    };
    getStatistics(): {
        data: {};
    };
    getEmbyImports(page?: number, limit?: number): {
        jobs: any[];
        total: number;
        page: number;
        limit: number;
    };
}
//# sourceMappingURL=monitoring-temp.controller.d.ts.map