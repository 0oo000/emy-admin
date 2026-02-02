const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00',
  multipleStatements: true
};

const migrations = [
  'src/database/migrations/010_create_reports_system.sql',
  'src/database/migrations/011_create_security_audit_system.sql',
  'src/database/migrations/012_create_automation_notification_system.sql'
];

async function runMigration() {
  console.log('📢 开始运行新功能数据库迁移...\n');

  let connection = null;

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功\n');

    // 执行所有迁移文件
    for (const migrationFile of migrations) {
      console.log(`📄 执行迁移: ${migrationFile}`);
      const migrationPath = path.join(__dirname, migrationFile);
      const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

      // 直接执行整个SQL文件
      try {
        console.log('   执行完整SQL文件...');
        await connection.query(migrationSQL);
        console.log('   ✅ SQL执行成功');
      } catch (error) {
        if (error.message.includes('already exists') || error.message.includes('Duplicate column')) {
          console.log(`   ⚠️  跳过已存在的结构: ${error.message.split(':')[0]}`);
        } else {
          console.error(`   ❌ 执行失败: ${error.message}`);
          // 尝试分割执行
          console.log('   🔄 尝试分割执行...');
          const statements = migrationSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

          for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.length > 0) {
              try {
                console.log(`   执行语句 ${i + 1}/${statements.length}: ${statement.substring(0, 50)}...`);
                await connection.query(statement);
              } catch (subError) {
                if (subError.message.includes('already exists') || subError.message.includes('Duplicate column')) {
                  console.log(`   ⚠️  跳过已存在的结构`);
                } else {
                  console.error(`   ❌ 语句执行失败: ${subError.message}`);
                }
              }
            }
          }
        }
      }
    }

    console.log('\n✅ 所有迁移执行完成！');

    // 验证表结构
    console.log('\n🔍 验证表结构...');

    const newTables = [
      'report_definitions',
      'report_instances',
      'dashboards',
      'roles',
      'user_roles',
      'permissions',
      'audit_logs',
      'login_logs',
      'scheduled_jobs',
      'notification_templates',
      'notification_queue',
      'email_configs',
      'automation_workflows'
    ];

    for (const tableName of newTables) {
      try {
        const [tables] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`);
        if (tables.length > 0) {
          console.log(`✅ ${tableName}表创建成功`);
        } else {
          console.log(`❌ ${tableName}表创建失败`);
        }
      } catch (error) {
        console.log(`❌ ${tableName}表检查失败: ${error.message}`);
      }
    }

    // 检查默认数据
    try {
      const [roleCount] = await connection.execute('SELECT COUNT(*) as count FROM roles');
      console.log(`\n📊 默认角色数量: ${roleCount[0].count}`);

      const [templateCount] = await connection.execute('SELECT COUNT(*) as count FROM notification_templates');
      console.log(`📊 默认通知模板数量: ${templateCount[0].count}`);

      const [jobCount] = await connection.execute('SELECT COUNT(*) as count FROM scheduled_jobs');
      console.log(`📊 默认定时任务数量: ${jobCount[0].count}`);
    } catch (error) {
      console.log(`⚠️  数据检查失败: ${error.message}`);
    }
    
  } catch (error) {
    console.error('❌ 迁移失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

runMigration().catch(console.error);
