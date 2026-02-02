import { DatabaseService } from '../database/database.service';
export declare class AdTargetingService {
    private readonly databaseService;
    private readonly logger;
    constructor(databaseService: DatabaseService);
    applyTargeting(query: any, targetingOptions: any): Promise<any>;
    private applyBehavioralTargeting;
    private applyGeographicTargeting;
    private applyTimeTargeting;
    private getUserBehaviorProfile;
    getTargetingRecommendations(adId: number): Promise<any>;
    optimizeTargeting(adId: number): Promise<any>;
    private analyzeAdPerformance;
    private generateOptimizations;
    private applyOptimizations;
}
//# sourceMappingURL=ad-targeting.service.d.ts.map