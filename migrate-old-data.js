const mysql = require('mysql2/promise');

// 旧数据库连接配置（从您的测试.txt文件）
const oldDbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

// 新系统数据库配置（当前系统）
const newDbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

async function migrateOldData() {
  console.log('🔄 开始数据迁移...\n');
  
  let connection = null;
  
  try {
    // 连接到数据库
    console.log('📡 连接到数据库...');
    connection = await mysql.createConnection(oldDbConfig);
    console.log('✅ 数据库连接成功\n');
    
    // 首先检查是否有旧的用户表结构
    console.log('🔍 检查数据库中的所有表...');
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📋 数据库表列表:');
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`   ${index + 1}. ${tableName}`);
    });
    
    // 查找可能包含旧用户数据的表
    const possibleUserTables = [];
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      
      // 检查表结构，寻找包含embyid, embyname等字段的表
      try {
        const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
        const columnNames = columns.map(col => col.Field.toLowerCase());
        
        // 如果表包含embyid或embyname字段，可能是旧用户表
        if (columnNames.includes('embyid') || columnNames.includes('embyname') || 
            (columnNames.includes('email') && columnNames.includes('password'))) {
          possibleUserTables.push({
            name: tableName,
            columns: columns
          });
        }
      } catch (error) {
        console.log(`   ⚠️  无法检查表 ${tableName}: ${error.message}`);
      }
    }
    
    console.log(`\n🎯 找到 ${possibleUserTables.length} 个可能包含用户数据的表:`);
    possibleUserTables.forEach((table, index) => {
      console.log(`\n${index + 1}. 表名: ${table.name}`);
      console.log('   字段:');
      table.columns.forEach(col => {
        console.log(`      ${col.Field}: ${col.Type}`);
      });
    });
    
    // 检查每个可能的用户表的数据
    for (const table of possibleUserTables) {
      console.log(`\n📊 检查表 ${table.name} 的数据...`);
      try {
        const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM \`${table.name}\``);
        const count = countResult[0].count;
        console.log(`   📈 记录数: ${count}`);
        
        if (count > 0) {
          // 获取前5条记录作为示例
          const [sampleData] = await connection.execute(`SELECT * FROM \`${table.name}\` LIMIT 5`);
          console.log('   📋 示例数据:');
          sampleData.forEach((row, index) => {
            console.log(`      记录 ${index + 1}:`);
            Object.entries(row).forEach(([key, value]) => {
              console.log(`         ${key}: ${value}`);
            });
            console.log('');
          });
          
          // 如果这个表看起来像用户表，询问是否迁移
          if (count >= 20) { // 您提到有22个用户
            console.log(`   🎯 表 ${table.name} 包含 ${count} 条记录，可能是您的用户数据！`);
          }
        }
      } catch (error) {
        console.log(`   ❌ 无法读取表 ${table.name}: ${error.message}`);
      }
    }
    
    // 特别检查是否有备份表或历史表
    console.log('\n🔍 检查可能的备份表...');
    const backupTablePatterns = ['users_backup', 'users_old', 'user_backup', 'backup_users', 'old_users'];
    for (const pattern of backupTablePatterns) {
      const tableExists = tables.some(table => Object.values(table)[0].toLowerCase().includes(pattern));
      if (tableExists) {
        console.log(`   ✅ 找到可能的备份表: ${pattern}`);
      }
    }
    
    console.log('\n💡 数据迁移建议:');
    console.log('================================');
    console.log('1. 如果找到了包含您22个用户的表，我们可以将数据迁移到新系统');
    console.log('2. 需要将旧表结构的数据转换为新系统的表结构');
    console.log('3. 保留所有重要的用户信息（邮箱、用户名、状态等）');
    console.log('4. 为旧用户生成新的密码哈希（因为加密方式可能不同）');
    
    console.log('\n🔧 下一步操作:');
    console.log('================================');
    console.log('请确认哪个表包含您的22个用户数据，然后我将执行迁移。');
    
  } catch (error) {
    console.error('❌ 数据库操作失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

async function main() {
  console.log('🚀 开始检查旧数据库中的用户数据...\n');
  console.log('📍 旧系统信息:');
  console.log('   🌐 旧管理系统: https://ceshi.3777357.xyz');
  console.log('   🗄️  数据库: 152.53.36.152');
  console.log('   👤 数据库用户: ceshi_3777359_xy');
  console.log('');
  
  await migrateOldData();
  console.log('\n✅ 检查完成！');
}

main().catch(console.error);
