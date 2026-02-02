import { PlansService } from './plans.service';
export declare class PlansController {
    private readonly plansService;
    constructor(plansService: PlansService);
    findAll(): Promise<{
        success: boolean;
        data: {
            plans: any[];
        };
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: {
            plan: any;
        };
    }>;
    create(createPlanDto: any): Promise<{
        success: boolean;
        data: {
            plan: any;
        };
        message: string;
    }>;
    update(id: number, updatePlanDto: any): Promise<{
        success: boolean;
        data: {
            plan: any;
        };
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    toggleStatus(id: number): Promise<{
        success: boolean;
        data: {
            plan: any;
        };
        message: string;
    }>;
}
//# sourceMappingURL=plans.controller.d.ts.map