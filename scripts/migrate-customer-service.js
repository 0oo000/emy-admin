const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  const connection = await mysql.createConnection({
    host: '152.53.36.152',
    user: 'ceshi_3777359_xy',
    password: 'WbcSWhWxmks4576K',
    database: 'ceshi_3777359_xy',
    multipleStatements: true
  });

  try {
    console.log('🔄 开始执行客服系统数据库迁移...\n');

    const sqlFile = path.join(__dirname, '../migrations/20250101000006_create_customer_service_tables.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');

    await connection.query(sql);

    console.log('✅ 客服系统数据库迁移完成！\n');

    // 验证表是否创建成功
    const [tables] = await connection.query("SHOW TABLES LIKE '%customer%'");
    console.log('📋 已创建的表:');
    tables.forEach(table => {
      console.log(`  - ${Object.values(table)[0]}`);
    });

    // 检查默认数据
    const [services] = await connection.query('SELECT * FROM customer_services');
    console.log(`\n📊 客服配置数量: ${services.length}`);
    if (services.length > 0) {
      console.log('默认配置:');
      services.forEach(service => {
        console.log(`  - ${service.name} (${service.type}): ${service.is_enabled ? '✅ 启用' : '❌ 禁用'}`);
      });
    }

  } catch (error) {
    console.error('❌ 迁移失败:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

runMigration().catch(console.error);

