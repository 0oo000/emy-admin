/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('emby_accounts', function(table) {
    table.increments('id').primary();
    table.string('username', 100).notNullable().unique();
    table.string('display_name', 100).notNullable();
    table.integer('owner_user_id').unsigned().notNullable();
    table.integer('plan_id').unsigned().notNullable();
    table.enum('status', ['active', 'expired', 'suspended', 'deleted']).defaultTo('active');
    table.datetime('expires_at').notNullable();
    table.integer('cluster_id').defaultTo(1);
    table.text('notes').nullable();
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('owner_user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('plan_id').references('id').inTable('plans').onDelete('RESTRICT');
    
    // Indexes
    table.index(['owner_user_id']);
    table.index(['plan_id']);
    table.index(['status']);
    table.index(['expires_at']);
    table.index(['cluster_id']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('emby_accounts');
};
