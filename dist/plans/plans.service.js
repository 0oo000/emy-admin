"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let PlansService = class PlansService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async findAll() {
        const knex = this.databaseService.getKnex();
        return knex('plans')
            .where('status', 'active')
            .orderBy('price', 'asc');
    }
    async findOne(id) {
        const knex = this.databaseService.getKnex();
        const plan = await knex('plans')
            .where('id', id)
            .first();
        if (!plan) {
            throw new common_1.NotFoundException(`Plan with ID ${id} not found`);
        }
        return plan;
    }
    async create(createPlanDto) {
        const knex = this.databaseService.getKnex();
        if (!createPlanDto.name || !createPlanDto.price || !createPlanDto.duration_days) {
            throw new common_1.BadRequestException('Missing required fields: name, price, duration_days');
        }
        const existingPlan = await knex('plans')
            .where('name', createPlanDto.name)
            .where('status', 'active')
            .first();
        if (existingPlan) {
            throw new common_1.BadRequestException('Plan name already exists');
        }
        const [planId] = await knex('plans').insert({
            name: createPlanDto.name,
            description: createPlanDto.description || null,
            price: parseFloat(createPlanDto.price),
            duration_days: parseInt(createPlanDto.duration_days),
            max_devices: parseInt(createPlanDto.max_devices) || 1,
            features: createPlanDto.features ? JSON.stringify(createPlanDto.features) : null,
            status: createPlanDto.status || 'active',
            created_at: new Date(),
            updated_at: new Date(),
        });
        return this.findOne(planId);
    }
    async update(id, updatePlanDto) {
        const knex = this.databaseService.getKnex();
        const plan = await this.findOne(id);
        const updateData = {
            ...updatePlanDto,
            updated_at: new Date(),
        };
        if (updatePlanDto.price !== undefined) {
            updateData.price = parseFloat(updatePlanDto.price);
        }
        if (updatePlanDto.duration_days !== undefined) {
            updateData.duration_days = parseInt(updatePlanDto.duration_days);
        }
        if (updatePlanDto.max_devices !== undefined) {
            updateData.max_devices = parseInt(updatePlanDto.max_devices);
        }
        if (updatePlanDto.features !== undefined) {
            updateData.features = JSON.stringify(updatePlanDto.features);
        }
        await knex('plans')
            .where('id', id)
            .update(updateData);
        return this.findOne(id);
    }
    async remove(id) {
        const knex = this.databaseService.getKnex();
        const plan = await this.findOne(id);
        await knex('plans')
            .where('id', id)
            .update({
            status: 'archived',
            updated_at: new Date(),
        });
        return { message: 'Plan archived successfully' };
    }
    async toggleStatus(id) {
        const knex = this.databaseService.getKnex();
        const plan = await this.findOne(id);
        const newStatus = plan.status === 'active' ? 'inactive' : 'active';
        await knex('plans')
            .where('id', id)
            .update({
            status: newStatus,
            updated_at: new Date(),
        });
        return this.findOne(id);
    }
};
exports.PlansService = PlansService;
exports.PlansService = PlansService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], PlansService);
//# sourceMappingURL=plans.service.js.map