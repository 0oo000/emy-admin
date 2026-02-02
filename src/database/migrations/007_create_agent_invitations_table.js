/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('agent_invitations', function(table) {
    table.increments('id').primary();
    table.integer('agent_id').unsigned().notNullable();
    table.string('invite_code', 20).notNullable().unique();
    table.string('invite_link', 500).notNullable();
    table.integer('used_count').defaultTo(0);
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('agent_id').references('id').inTable('agent_profiles').onDelete('CASCADE');
    
    // Indexes
    table.index(['agent_id']);
    table.index(['invite_code']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('agent_invitations');
};
