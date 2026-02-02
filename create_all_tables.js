const knex = require('knex');
const config = require('./knexfile.js');

async function createAllTables() {
  const db = knex(config.development);
  
  try {
    console.log('🏗️  Creating all tables...');
    
    // Create users table
    await db.schema.createTableIfNotExists('users', function(table) {
      table.increments('id').primary();
      table.string('email', 255).notNullable().unique();
      table.string('password_hash', 255).notNullable();
      table.enum('role', ['user', 'agent', 'admin']).defaultTo('user');
      table.enum('status', ['active', 'inactive', 'suspended', 'banned']).defaultTo('active');
      table.string('tg_id', 50).nullable();
      table.string('tg_username', 100).nullable();
      table.timestamps(true, true);
      
      table.index(['email']);
      table.index(['role']);
      table.index(['status']);
      table.index(['tg_id']);
    });
    console.log('✅ Created users table');

    // Create plans table
    await db.schema.createTableIfNotExists('plans', function(table) {
      table.increments('id').primary();
      table.string('name', 100).notNullable();
      table.text('description').nullable();
      table.decimal('price', 10, 2).notNullable();
      table.integer('duration_days').notNullable();
      table.integer('max_devices').defaultTo(1);
      table.json('features').nullable();
      table.enum('status', ['active', 'inactive', 'archived']).defaultTo('active');
      table.timestamps(true, true);

      table.index(['status']);
      table.index(['price']);
    });
    console.log('✅ Created plans table');

    // Create emby_accounts table
    await db.schema.createTableIfNotExists('emby_accounts', function(table) {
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

      table.index(['owner_user_id']);
      table.index(['plan_id']);
      table.index(['status']);
      table.index(['expires_at']);
      table.index(['cluster_id']);
    });
    console.log('✅ Created emby_accounts table');

    // Create orders table
    await db.schema.createTableIfNotExists('orders', function(table) {
      table.increments('id').primary();
      table.integer('user_id').unsigned().notNullable();
      table.integer('plan_id').unsigned().notNullable();
      table.decimal('amount', 10, 2).notNullable();
      table.enum('status', ['pending', 'paid', 'expired', 'cancelled', 'refunded']).defaultTo('pending');
      table.string('payment_method', 50).nullable();
      table.string('payment_id', 100).nullable();
      table.datetime('expires_at').notNullable();
      table.timestamps(true, true);

      table.index(['user_id']);
      table.index(['plan_id']);
      table.index(['status']);
      table.index(['payment_id']);
      table.index(['expires_at']);
    });
    console.log('✅ Created orders table');

    // Create agent_profiles table
    await db.schema.createTableIfNotExists('agent_profiles', function(table) {
      table.increments('id').primary();
      table.integer('user_id').unsigned().notNullable().unique();
      table.integer('level').defaultTo(1);
      table.integer('parent_agent_id').unsigned().nullable();
      table.decimal('commission_rate', 5, 4).defaultTo(0.1000);
      table.enum('status', ['active', 'inactive', 'suspended']).defaultTo('active');
      table.timestamps(true, true);

      table.index(['user_id']);
      table.index(['parent_agent_id']);
      table.index(['level']);
      table.index(['status']);
    });
    console.log('✅ Created agent_profiles table');

    // Create agent_commissions table
    await db.schema.createTableIfNotExists('agent_commissions', function(table) {
      table.increments('id').primary();
      table.integer('agent_id').unsigned().notNullable();
      table.integer('source_user_id').unsigned().notNullable();
      table.integer('order_id').unsigned().notNullable();
      table.decimal('amount', 10, 2).notNullable();
      table.decimal('rate', 5, 4).notNullable();
      table.decimal('credited_amount', 10, 2).defaultTo(0);
      table.enum('status', ['pending', 'settled']).defaultTo('pending');
      table.timestamps(true, true);

      table.index(['agent_id']);
      table.index(['source_user_id']);
      table.index(['order_id']);
      table.index(['status']);
    });
    console.log('✅ Created agent_commissions table');

    // Create agent_invitations table
    await db.schema.createTableIfNotExists('agent_invitations', function(table) {
      table.increments('id').primary();
      table.integer('agent_id').unsigned().notNullable();
      table.string('invite_code', 20).notNullable().unique();
      table.string('invite_link', 500).notNullable();
      table.integer('used_count').defaultTo(0);
      table.timestamps(true, true);

      table.index(['agent_id']);
      table.index(['invite_code']);
    });
    console.log('✅ Created agent_invitations table');

    // Create wallet_accounts table
    await db.schema.createTableIfNotExists('wallet_accounts', function(table) {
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

    // Create wallet_transactions table
    await db.schema.createTableIfNotExists('wallet_transactions', function(table) {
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

    // Create recharge_orders table
    await db.schema.createTableIfNotExists('recharge_orders', function(table) {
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

    console.log('🎉 All tables created successfully!');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
  } finally {
    await db.destroy();
  }
}

createAllTables();
