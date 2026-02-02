/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('plans', function(table) {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.text('description').nullable();
    table.decimal('price', 10, 2).notNullable();
    table.integer('duration_days').notNullable();
    table.integer('max_devices').defaultTo(1);
    table.json('features').nullable();
    table.enum('status', ['active', 'inactive', 'archived']).defaultTo('active');
    table.timestamps(true, true);
    
    // Indexes
    table.index(['status']);
    table.index(['price']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('plans');
};
