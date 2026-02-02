const knex = require('knex');
const config = require('./knexfile.js');

async function resetDatabase() {
  const db = knex(config.development);
  
  try {
    console.log('🗑️  Dropping existing tables...');
    
    // Drop tables in reverse order to handle foreign key constraints
    const tables = [
      'wallet_transactions',
      'recharge_orders', 
      'agent_invitations',
      'agent_commissions',
      'agent_profiles',
      'wallet_accounts',
      'orders',
      'emby_accounts',
      'plans',
      'users',
      'knex_migrations',
      'knex_migrations_lock'
    ];
    
    for (const table of tables) {
      try {
        await db.schema.dropTableIfExists(table);
        console.log(`✅ Dropped table: ${table}`);
      } catch (error) {
        console.log(`⚠️  Table ${table} doesn't exist or couldn't be dropped`);
      }
    }
    
    console.log('✅ Database reset completed');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
  } finally {
    await db.destroy();
  }
}

resetDatabase();
