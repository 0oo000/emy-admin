import { RedemptionCodesService, CreateRedemptionCodeBatchDto, UseRedemptionCodeDto, RedemptionCodeQueryDto } from '../services/redemption-codes.service';
export declare class RedemptionCodesController {
    private readonly redemptionCodesService;
    constructor(redemptionCodesService: RedemptionCodesService);
    createBatch(createDto: CreateRedemptionCodeBatchDto, req: any): Promise<{
        batch: import("../entities/redemption-code-batch.entity").RedemptionCodeBatch;
        codes: import("../entities/redemption-code.entity").RedemptionCode[];
    }>;
    findAllBatches(query: any): Promise<{
        batches: import("../entities/redemption-code-batch.entity").RedemptionCodeBatch[];
        total: number;
        page: number;
        limit: number;
    }>;
    findAllCodes(query: RedemptionCodeQueryDto): Promise<{
        codes: import("../entities/redemption-code.entity").RedemptionCode[];
        total: number;
        page: number;
        limit: number;
    }>;
    getStatistics(): Promise<any>;
    findByCode(code: string): Promise<import("../entities/redemption-code.entity").RedemptionCode>;
    validateCode(body: {
        code: string;
    }): Promise<{
        valid: boolean;
        message?: string;
        code_info?: import("../entities/redemption-code.entity").RedemptionCode;
    }>;
    useCode(useDto: UseRedemptionCodeDto): Promise<{
        code: import("../entities/redemption-code.entity").RedemptionCode;
        result: any;
    }>;
}
//# sourceMappingURL=redemption-codes.controller.d.ts.map