import { DatabaseService } from '../database/database.service';
import { CreateAdvertisementDto, UpdateAdvertisementDto, AdFilterDto, AdImpressionDto, AdClickDto, AdStatisticsDto, AdPlacementDto, BulkAdActionDto } from './dto/advertisement.dto';
import { AdTargetingService } from './ad-targeting.service';
import { AdAnalyticsService } from './ad-analytics.service';
export declare class AdvertisementsService {
    private readonly databaseService;
    private readonly adTargetingService;
    private readonly adAnalyticsService;
    private readonly logger;
    constructor(databaseService: DatabaseService, adTargetingService: AdTargetingService, adAnalyticsService: AdAnalyticsService);
    create(createAdDto: CreateAdvertisementDto, createdBy: number): Promise<any>;
    findAll(filterDto: AdFilterDto): Promise<any>;
    findOne(id: number): Promise<any>;
    update(id: number, updateAdDto: UpdateAdvertisementDto): Promise<any>;
    delete(id: number): Promise<any>;
    recordImpression(impressionDto: AdImpressionDto): Promise<any>;
    recordClick(clickDto: AdClickDto): Promise<any>;
    getAdsForPlacement(placementDto: AdPlacementDto): Promise<any>;
    bulkAction(bulkActionDto: BulkAdActionDto): Promise<any>;
    getStatistics(statisticsDto: AdStatisticsDto): Promise<any>;
}
//# sourceMappingURL=advertisements.service.d.ts.map