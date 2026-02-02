import { AdvertisementsService } from './advertisements.service';
import { AdTargetingService } from './ad-targeting.service';
import { AdAnalyticsService } from './ad-analytics.service';
import { CreateAdvertisementDto, UpdateAdvertisementDto, AdFilterDto, AdImpressionDto, AdClickDto, AdStatisticsDto, AdPlacementDto, BulkAdActionDto } from './dto/advertisement.dto';
export declare class AdvertisementsController {
    private readonly advertisementsService;
    private readonly adTargetingService;
    private readonly adAnalyticsService;
    constructor(advertisementsService: AdvertisementsService, adTargetingService: AdTargetingService, adAnalyticsService: AdAnalyticsService);
    createAdvertisement(createAdDto: CreateAdvertisementDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getAdvertisements(filterDto: AdFilterDto): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getAdvertisement(id: number): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    updateAdvertisement(id: number, updateAdDto: UpdateAdvertisementDto): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    deleteAdvertisement(id: number): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    bulkAction(bulkActionDto: BulkAdActionDto): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getAdStatistics(id: number): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getOverallStatistics(statisticsDto: AdStatisticsDto): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getTargetingRecommendations(id: number): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    optimizeTargeting(id: number): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    generateReport(reportOptions: any): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getRealtimeMetrics(): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    getAdsForPlacement(placementDto: AdPlacementDto): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data: any[];
    }>;
    recordImpression(impressionDto: AdImpressionDto): Promise<any>;
    recordClick(clickDto: AdClickDto): Promise<any>;
    getUserAdvertisements(req: any, filterDto: AdFilterDto): Promise<{
        success: boolean;
        data: any;
        message?: undefined;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
    createUserAdvertisement(createAdDto: CreateAdvertisementDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: any;
    } | {
        success: boolean;
        message: any;
        data?: undefined;
    }>;
}
//# sourceMappingURL=advertisements.controller.d.ts.map