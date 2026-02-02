/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('wallet_transactions', function(table) {
    table.increments('id').primary();
    table.integer('wallet_account_id').unsigned().notNullable();
    table.enum('type', [
      'recharge', 'purchase', 'commission', 'refund', 
      'admin_credit', 'admin_debit', 'freeze', 'unfreeze', 'reversal'
    ]).notNullable();
    table.decimal('amount', 18, 2).notNullable();
    table.decimal('balance_before', 18, 2).notNullable();
    table.decimal('balance_after', 18, 2).notNullable();
    table.string('reference_id', 100).nullable();
    table.string('reference_type', 50).nullable();
    table.text('description').nullable();
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('wallet_account_id').references('id').inTable('wallet_accounts').onDelete('CASCADE');
    
    // Indexes
    table.index(['wallet_account_id']);
    table.index(['type']);
    table.index(['reference_id']);
    table.index(['created_at']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('wallet_transactions');
};
