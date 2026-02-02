/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('agent_commissions', function(table) {
    table.increments('id').primary();
    table.integer('agent_id').unsigned().notNullable();
    table.integer('source_user_id').unsigned().notNullable();
    table.integer('order_id').unsigned().notNullable();
    table.decimal('amount', 10, 2).notNullable();
    table.decimal('rate', 5, 4).notNullable();
    table.decimal('credited_amount', 10, 2).defaultTo(0);
    table.enum('status', ['pending', 'settled']).defaultTo('pending');
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('agent_id').references('id').inTable('agent_profiles').onDelete('CASCADE');
    table.foreign('source_user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('order_id').references('id').inTable('orders').onDelete('CASCADE');
    
    // Indexes
    table.index(['agent_id']);
    table.index(['source_user_id']);
    table.index(['order_id']);
    table.index(['status']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('agent_commissions');
};
