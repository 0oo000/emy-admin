const mysql = require('mysql2/promise');

async function checkDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: '152.53.36.152',
      user: 'ceshi_3777359_xy',
      password: 'WbcSWhWxmks4576K',
      database: 'ceshi_3777359_xy'
    });

    console.log('✅ 数据库连接成功');

    // 检查所有表
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\n📋 数据库中的表:');
    if (tables.length === 0) {
      console.log('❌ 没有找到任何表！');
    } else {
      tables.forEach((table, index) => {
        console.log(`${index + 1}. ${Object.values(table)[0]}`);
      });
    }

    // 检查迁移表
    try {
      const [migrations] = await connection.execute('SELECT * FROM knex_migrations');
      console.log('\n🔄 已运行的迁移:');
      if (migrations.length === 0) {
        console.log('❌ 没有运行任何迁移！');
      } else {
        migrations.forEach((migration, index) => {
          console.log(`${index + 1}. ${migration.name} (${migration.migration_time})`);
        });
      }
    } catch (error) {
      console.log('\n❌ knex_migrations 表不存在，说明从未运行过迁移');
    }

    // 如果有emby_accounts表，检查数据
    try {
      const [accounts] = await connection.execute('SELECT COUNT(*) as count FROM emby_accounts');
      console.log(`\n📊 emby_accounts 表中的记录数: ${accounts[0].count}`);
    } catch (error) {
      console.log('\n❌ emby_accounts 表不存在');
    }

    await connection.end();
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
  }
}

checkDatabase();
