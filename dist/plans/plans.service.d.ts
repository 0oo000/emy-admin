import { DatabaseService } from '../database/database.service';
export declare class PlansService {
    private readonly databaseService;
    constructor(databaseService: DatabaseService);
    findAll(): Promise<any[]>;
    findOne(id: number): Promise<any>;
    create(createPlanDto: any): Promise<any>;
    update(id: number, updatePlanDto: any): Promise<any>;
    remove(id: number): Promise<{
        message: string;
    }>;
    toggleStatus(id: number): Promise<any>;
}
//# sourceMappingURL=plans.service.d.ts.map