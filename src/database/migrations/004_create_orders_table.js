/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('orders', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.integer('plan_id').unsigned().notNullable();
    table.decimal('amount', 10, 2).notNullable();
    table.enum('status', ['pending', 'paid', 'expired', 'cancelled', 'refunded']).defaultTo('pending');
    table.string('payment_method', 50).nullable();
    table.string('payment_id', 100).nullable();
    table.datetime('expires_at').notNullable();
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('plan_id').references('id').inTable('plans').onDelete('RESTRICT');
    
    // Indexes
    table.index(['user_id']);
    table.index(['plan_id']);
    table.index(['status']);
    table.index(['payment_id']);
    table.index(['expires_at']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('orders');
};
