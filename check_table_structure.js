const mysql = require('mysql2/promise');

async function checkTableStructure() {
  try {
    const connection = await mysql.createConnection({
      host: '152.53.36.152',
      user: 'ceshi_3777359_xy',
      password: 'WbcSWhWxmks4576K',
      database: 'ceshi_3777359_xy'
    });

    console.log('✅ 数据库连接成功');

    // 检查几个关键表的结构
    const tables = ['users', 'plans', 'emby_accounts', 'agent_profiles', 'wallet_accounts'];
    
    for (const table of tables) {
      console.log(`\n📋 ${table} 表结构:`);
      try {
        const [columns] = await connection.execute(`DESCRIBE ${table}`);
        columns.forEach(col => {
          console.log(`  ${col.Field} - ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? `(${col.Key})` : ''}`);
        });
      } catch (error) {
        console.log(`  ❌ 表不存在或无法访问: ${error.message}`);
      }
    }

    await connection.end();
  } catch (error) {
    console.error('❌ 错误:', error.message);
  }
}

checkTableStructure();
