/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('agent_profiles', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().unique();
    table.integer('level').defaultTo(1);
    table.integer('parent_agent_id').unsigned().nullable();
    table.decimal('commission_rate', 5, 4).defaultTo(0.1000);
    table.enum('status', ['active', 'inactive', 'suspended']).defaultTo('active');
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('parent_agent_id').references('id').inTable('agent_profiles').onDelete('SET NULL');
    
    // Indexes
    table.index(['user_id']);
    table.index(['parent_agent_id']);
    table.index(['level']);
    table.index(['status']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('agent_profiles');
};
