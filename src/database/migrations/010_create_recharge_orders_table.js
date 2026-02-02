/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('recharge_orders', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.decimal('amount_expected', 10, 2).notNullable();
    table.decimal('amount_paid', 10, 2).nullable();
    table.string('channel', 50).notNullable();
    table.string('channel_trade_no', 100).notNullable().unique();
    table.enum('status', ['pending', 'success', 'failed', 'closed']).defaultTo('pending');
    table.datetime('expire_at').notNullable();
    table.datetime('paid_at').nullable();
    table.json('meta').nullable();
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    
    // Indexes
    table.index(['user_id']);
    table.index(['channel']);
    table.index(['channel_trade_no']);
    table.index(['status']);
    table.index(['expire_at']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('recharge_orders');
};
