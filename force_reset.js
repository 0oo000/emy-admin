const knex = require('knex');
const config = require('./knexfile.js');

async function forceReset() {
  const db = knex(config.development);
  
  try {
    console.log('🔧 Force dropping users table...');
    
    // Disable foreign key checks
    await db.raw('SET FOREIGN_KEY_CHECKS = 0');
    
    // Drop users table specifically
    await db.raw('DROP TABLE IF EXISTS users');
    console.log('✅ Dropped users table');
    
    // Re-enable foreign key checks
    await db.raw('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('✅ Force reset completed');
  } catch (error) {
    console.error('❌ Error in force reset:', error);
  } finally {
    await db.destroy();
  }
}

forceReset();
