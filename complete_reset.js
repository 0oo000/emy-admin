const knex = require('knex');
const config = require('./knexfile.js');

async function completeReset() {
  const db = knex(config.development);
  
  try {
    console.log('🧹 Complete database cleanup...');
    
    // Disable foreign key checks
    await db.raw('SET FOREIGN_KEY_CHECKS = 0');
    
    // Get all tables in the database
    const tables = await db.raw('SHOW TABLES');
    const tableNames = tables[0].map(row => Object.values(row)[0]);
    
    console.log('Found tables:', tableNames);
    
    // Drop all tables
    for (const tableName of tableNames) {
      try {
        await db.raw(`DROP TABLE IF EXISTS \`${tableName}\``);
        console.log(`✅ Dropped table: ${tableName}`);
      } catch (error) {
        console.log(`⚠️  Could not drop table ${tableName}:`, error.message);
      }
    }
    
    // Re-enable foreign key checks
    await db.raw('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('✅ Complete database cleanup finished');
  } catch (error) {
    console.error('❌ Error in complete reset:', error);
  } finally {
    await db.destroy();
  }
}

completeReset();
