import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class OrdersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll() {
    const knex = this.databaseService.getKnex();
    
    return knex('orders')
      .select([
        'orders.*',
        'users.email as user_email',
        'plans.name as plan_name',
      ])
      .leftJoin('users', 'orders.user_id', 'users.id')
      .leftJoin('plans', 'orders.plan_id', 'plans.id')
      .orderBy('orders.created_at', 'desc');
  }

  async findOne(id: number) {
    const knex = this.databaseService.getKnex();
    
    const order = await knex('orders')
      .select([
        'orders.*',
        'users.email as user_email',
        'plans.name as plan_name',
      ])
      .leftJoin('users', 'orders.user_id', 'users.id')
      .leftJoin('plans', 'orders.plan_id', 'plans.id')
      .where('orders.id', id)
      .first();

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }
}
