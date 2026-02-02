import { DatabaseService } from '../database/database.service';
import { AdStatisticsDto } from './dto/advertisement.dto';
export declare class AdAnalyticsService {
    private readonly databaseService;
    private readonly logger;
    constructor(databaseService: DatabaseService);
    getAdStatistics(adId: number): Promise<any>;
    getOverallStatistics(statisticsDto: AdStatisticsDto): Promise<any>;
    generateReport(reportOptions: any): Promise<any>;
    private convertToCSV;
    private convertToExcel;
    getRealtimeMetrics(): Promise<any>;
}
//# sourceMappingURL=ad-analytics.service.d.ts.map