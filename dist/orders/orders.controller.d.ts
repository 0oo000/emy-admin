import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    findAll(): Promise<{
        success: boolean;
        data: {
            orders: any[];
        };
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: {
            order: any;
        };
    }>;
}
//# sourceMappingURL=orders.controller.d.ts.map