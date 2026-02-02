/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('email', 255).notNullable();
    table.string('password_hash', 255).notNullable();
    table.enum('role', ['user', 'agent', 'admin']).defaultTo('user');
    table.enum('status', ['active', 'inactive', 'suspended', 'banned']).defaultTo('active');
    table.string('tg_id', 50).nullable();
    table.string('tg_username', 100).nullable();
    table.timestamps(true, true);

    // Indexes
    table.index(['email']);
    table.index(['role']);
    table.index(['status']);
    table.index(['tg_id']);
    table.unique(['email']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('users');
};
