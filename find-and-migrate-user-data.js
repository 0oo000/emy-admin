const mysql = require('mysql2/promise');

const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

async function findAndMigrateUserData() {
  console.log('🔍 查找并迁移用户数据...\n');
  
  let connection = null;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功\n');
    
    // 首先检查是否有任何表包含大量数据
    console.log('📊 检查所有表的数据量...');
    const [tables] = await connection.execute('SHOW TABLES');
    
    const tableDataCounts = [];
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      try {
        const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
        const count = countResult[0].count;
        tableDataCounts.push({ name: tableName, count });
        console.log(`   ${tableName}: ${count} 条记录`);
      } catch (error) {
        console.log(`   ${tableName}: 无法访问`);
      }
    }
    
    // 查找可能包含用户数据的表（记录数较多的表）
    const potentialUserTables = tableDataCounts.filter(table => table.count > 0);
    
    console.log('\n🎯 检查可能包含数据的表...');
    for (const table of potentialUserTables) {
      console.log(`\n📋 检查表: ${table.name} (${table.count} 条记录)`);
      
      try {
        // 获取表结构
        const [columns] = await connection.execute(`DESCRIBE \`${table.name}\``);
        console.log('   字段结构:');
        columns.forEach(col => {
          console.log(`      ${col.Field}: ${col.Type}`);
        });
        
        // 获取示例数据
        const [sampleData] = await connection.execute(`SELECT * FROM \`${table.name}\` LIMIT 2`);
        if (sampleData.length > 0) {
          console.log('   示例数据:');
          sampleData.forEach((row, index) => {
            console.log(`      记录 ${index + 1}:`);
            Object.entries(row).forEach(([key, value]) => {
              console.log(`         ${key}: ${value}`);
            });
            console.log('');
          });
        }
      } catch (error) {
        console.log(`   ❌ 无法读取表结构: ${error.message}`);
      }
    }
    
    // 检查是否有可能的备份数据
    console.log('\n🔍 尝试查找可能的历史数据...');
    
    // 检查是否有任何表名包含特定模式
    const searchPatterns = ['user', 'member', 'account', 'emby', 'backup', 'old'];
    for (const pattern of searchPatterns) {
      const matchingTables = tableDataCounts.filter(table => 
        table.name.toLowerCase().includes(pattern) && table.count > 0
      );
      
      if (matchingTables.length > 0) {
        console.log(`\n📌 包含 "${pattern}" 的表:`);
        matchingTables.forEach(table => {
          console.log(`   ${table.name}: ${table.count} 条记录`);
        });
      }
    }
    
    // 尝试查找可能被删除但仍有痕迹的数据
    console.log('\n🔍 检查是否有删除的数据痕迹...');
    try {
      // 检查是否有任何表包含您截图中显示的字段
      const targetFields = ['embyid', 'embyname', 'webname', 'webpassword', 'expiration_time'];
      
      for (const table of potentialUserTables) {
        try {
          const [columns] = await connection.execute(`DESCRIBE \`${table.name}\``);
          const columnNames = columns.map(col => col.Field.toLowerCase());
          
          const matchingFields = targetFields.filter(field => 
            columnNames.includes(field.toLowerCase())
          );
          
          if (matchingFields.length > 0) {
            console.log(`\n🎉 找到匹配的表: ${table.name}`);
            console.log(`   匹配字段: ${matchingFields.join(', ')}`);
            console.log(`   记录数: ${table.count}`);
            
            // 这很可能是您的用户数据表
            if (table.count >= 15) { // 接近您的22个用户
              console.log(`   🚀 这很可能是您的用户数据！准备迁移...`);
              await migrateUserDataFromTable(connection, table.name);
            }
          }
        } catch (error) {
          // 忽略错误继续检查
        }
      }
    } catch (error) {
      console.log(`   检查过程中出现错误: ${error.message}`);
    }
    
    console.log('\n💡 数据查找总结:');
    console.log('================================');
    console.log('基于当前检查结果，我们需要确定：');
    console.log('1. 您的22个用户数据可能已经被新系统覆盖');
    console.log('2. 或者数据在其他位置/备份中');
    console.log('3. 需要从旧系统的备份中恢复数据');
    
    console.log('\n🔧 建议的解决方案:');
    console.log('================================');
    console.log('1. 检查是否有数据库备份文件');
    console.log('2. 联系服务器管理员确认数据位置');
    console.log('3. 或者从旧管理系统导出用户数据');
    console.log('4. 手动重建重要的用户账户');
    
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

async function migrateUserDataFromTable(connection, tableName) {
  console.log(`\n🔄 开始从表 ${tableName} 迁移用户数据...`);
  
  try {
    // 获取所有用户数据
    const [oldUsers] = await connection.execute(`SELECT * FROM \`${tableName}\``);
    console.log(`📊 找到 ${oldUsers.length} 个用户记录`);
    
    // 备份当前的users表
    console.log('💾 备份当前users表...');
    await connection.execute(`CREATE TABLE users_backup_${Date.now()} AS SELECT * FROM users`);
    
    // 清空当前users表
    await connection.execute('DELETE FROM users');
    
    // 迁移数据
    console.log('🔄 开始迁移用户数据...');
    let migratedCount = 0;
    
    for (const oldUser of oldUsers) {
      try {
        // 构建新用户数据
        const email = oldUser.email || `user${oldUser.embyid || oldUser.id}@emby.local`;
        const role = 'user'; // 默认为普通用户
        const status = oldUser.disabled ? 'suspended' : 'active';
        
        // 插入到新的users表
        await connection.execute(`
          INSERT INTO users (email, password_hash, role, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, NOW(), NOW())
        `, [
          email,
          '$2a$12$defaultPasswordHash', // 临时密码哈希，用户需要重置密码
          role,
          status
        ]);
        
        migratedCount++;
        console.log(`   ✅ 迁移用户: ${email}`);
        
      } catch (error) {
        console.log(`   ❌ 迁移失败: ${error.message}`);
      }
    }
    
    console.log(`\n🎉 迁移完成！成功迁移 ${migratedCount} 个用户`);
    
  } catch (error) {
    console.error(`❌ 迁移过程失败: ${error.message}`);
  }
}

async function main() {
  console.log('🚀 开始查找和迁移用户数据...\n');
  await findAndMigrateUserData();
  console.log('\n✅ 操作完成！');
}

main().catch(console.error);
