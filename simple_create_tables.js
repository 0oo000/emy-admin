const knex = require('knex');
const config = require('./knexfile.js');

async function createTablesSimple() {
  const db = knex(config.development);
  
  try {
    console.log('🏗️  Creating missing tables...');
    
    // Check and create wallet_accounts table
    const hasWalletAccounts = await db.schema.hasTable('wallet_accounts');
    if (!hasWalletAccounts) {
      await db.schema.createTable('wallet_accounts', function(table) {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.enum('role_type', ['user', 'agent']).defaultTo('user');
        table.decimal('balance', 18, 2).defaultTo(0.00);
        table.decimal('frozen_balance', 18, 2).defaultTo(0.00);
        table.string('currency', 3).defaultTo('CNY');
        table.enum('status', ['normal', 'frozen']).defaultTo('normal');
        table.timestamps(true, true);
        
        table.index(['user_id']);
        table.index(['role_type']);
        table.index(['status']);
        table.unique(['user_id', 'role_type']);
      });
      console.log('✅ Created wallet_accounts table');
    } else {
      console.log('⏭️  wallet_accounts table already exists');
    }

    // Check and create wallet_transactions table
    const hasWalletTransactions = await db.schema.hasTable('wallet_transactions');
    if (!hasWalletTransactions) {
      await db.schema.createTable('wallet_transactions', function(table) {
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
        
        table.index(['wallet_account_id']);
        table.index(['type']);
        table.index(['reference_id']);
        table.index(['created_at']);
      });
      console.log('✅ Created wallet_transactions table');
    } else {
      console.log('⏭️  wallet_transactions table already exists');
    }

    // Check and create recharge_orders table
    const hasRechargeOrders = await db.schema.hasTable('recharge_orders');
    if (!hasRechargeOrders) {
      await db.schema.createTable('recharge_orders', function(table) {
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
        
        table.index(['user_id']);
        table.index(['channel']);
        table.index(['channel_trade_no']);
        table.index(['status']);
        table.index(['expire_at']);
      });
      console.log('✅ Created recharge_orders table');
    } else {
      console.log('⏭️  recharge_orders table already exists');
    }

    console.log('🎉 All required tables are ready!');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
  } finally {
    await db.destroy();
  }
}

createTablesSimple();
