import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PlansService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll() {
    const knex = this.databaseService.getKnex();

    return knex('plans')
      .where('status', 'active')
      .orderBy('price', 'asc');
  }

  async findOne(id: number) {
    const knex = this.databaseService.getKnex();

    const plan = await knex('plans')
      .where('id', id)
      .first();

    if (!plan) {
      throw new NotFoundException(`Plan with ID ${id} not found`);
    }

    return plan;
  }

  async create(createPlanDto: any) {
    const knex = this.databaseService.getKnex();

    // Validate required fields
    if (!createPlanDto.name || !createPlanDto.price || !createPlanDto.duration_days) {
      throw new BadRequestException('Missing required fields: name, price, duration_days');
    }

    // Check if plan name already exists
    const existingPlan = await knex('plans')
      .where('name', createPlanDto.name)
      .where('status', 'active')
      .first();

    if (existingPlan) {
      throw new BadRequestException('Plan name already exists');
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

  async update(id: number, updatePlanDto: any) {
    const knex = this.databaseService.getKnex();

    const plan = await this.findOne(id);

    const updateData: any = {
      ...updatePlanDto,
      updated_at: new Date(),
    };

    // Convert price and duration to proper types if provided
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

  async remove(id: number) {
    const knex = this.databaseService.getKnex();

    const plan = await this.findOne(id);

    // Soft delete by setting status to 'archived'
    await knex('plans')
      .where('id', id)
      .update({
        status: 'archived',
        updated_at: new Date(),
      });

    return { message: 'Plan archived successfully' };
  }

  async toggleStatus(id: number) {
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
}
