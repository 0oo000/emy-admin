/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('wallet_accounts', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.enum('role_type', ['user', 'agent']).defaultTo('user');
    table.decimal('balance', 18, 2).defaultTo(0.00);
    table.decimal('frozen_balance', 18, 2).defaultTo(0.00);
    table.char('currency', 3).defaultTo('CNY');
    table.enum('status', ['normal', 'frozen']).defaultTo('normal');
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    
    // Indexes
    table.index(['user_id']);
    table.index(['role_type']);
    table.index(['status']);
    
    // Unique constraint for user_id + role_type
    table.unique(['user_id', 'role_type']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('wallet_accounts');
};
