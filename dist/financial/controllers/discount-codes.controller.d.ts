import { DiscountCodesService, CreateDiscountCodeDto, UpdateDiscountCodeDto, UseDiscountCodeDto, DiscountCodeQueryDto } from '../services/discount-codes.service';
export declare class DiscountCodesController {
    private readonly discountCodesService;
    constructor(discountCodesService: DiscountCodesService);
    create(createDto: CreateDiscountCodeDto, req: any): Promise<import("../entities/discount-code.entity").DiscountCode>;
    findAll(query: DiscountCodeQueryDto): Promise<{
        codes: import("../entities/discount-code.entity").DiscountCode[];
        total: number;
        page: number;
        limit: number;
    }>;
    getStatistics(): Promise<any>;
    findOne(id: number): Promise<import("../entities/discount-code.entity").DiscountCode>;
    findByCode(code: string): Promise<import("../entities/discount-code.entity").DiscountCode>;
    validateCode(body: {
        code: string;
        user_id: number;
        amount: number;
    }): Promise<{
        valid: boolean;
        message?: string;
        discount_amount?: number;
        final_amount?: number;
    }>;
    useCode(useDto: UseDiscountCodeDto): Promise<{
        usage: import("../entities/discount-code-usage.entity").DiscountCodeUsage;
        discount_amount: number;
        final_amount: number;
    }>;
    update(id: number, updateDto: UpdateDiscountCodeDto, req: any): Promise<import("../entities/discount-code.entity").DiscountCode>;
    delete(id: number, req: any): Promise<{
        message: string;
    }>;
}
//# sourceMappingURL=discount-codes.controller.d.ts.map