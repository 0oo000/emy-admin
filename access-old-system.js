const mysql = require('mysql2/promise');

// 从测试.txt文件中的信息
const oldSystemInfo = {
  url: 'https://ceshi.3777357.xyz',
  username: 'web-admin',
  password: 'web-admin_lhlqb3ea'
};

const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

// 尝试通过不同方式访问旧系统数据
async function accessOldSystemData() {
  console.log('🔍 尝试访问旧管理系统数据...\n');
  
  console.log('📋 旧系统信息:');
  console.log(`   🌐 URL: ${oldSystemInfo.url}`);
  console.log(`   👤 用户名: ${oldSystemInfo.username}`);
  console.log(`   🔑 密码: ${oldSystemInfo.password}`);
  console.log('');
  
  // 方案1: 检查是否有其他数据库实例
  console.log('🔍 方案1: 检查是否有其他数据库实例...');
  await checkOtherDatabaseInstances();
  
  // 方案2: 检查当前数据库是否有历史数据痕迹
  console.log('\n🔍 方案2: 深度检查当前数据库...');
  await deepCheckCurrentDatabase();
  
  // 方案3: 尝试恢复可能被覆盖的数据
  console.log('\n🔍 方案3: 检查数据恢复可能性...');
  await checkDataRecoveryOptions();
}

async function checkOtherDatabaseInstances() {
  console.log('检查是否有其他数据库实例或端口...');
  
  // 尝试不同的端口
  const ports = [3306, 3307, 3308, 3309, 33060];
  
  for (const port of ports) {
    try {
      console.log(`   尝试端口 ${port}...`);
      
      const testConfig = { ...dbConfig, port };
      const connection = await mysql.createConnection(testConfig);
      
      const [databases] = await connection.execute('SHOW DATABASES');
      console.log(`   ✅ 端口 ${port} 连接成功，发现 ${databases.length} 个数据库`);
      
      // 检查每个数据库
      for (const dbRow of databases) {
        const dbName = Object.values(dbRow)[0];
        if (!['information_schema', 'mysql', 'performance_schema', 'sys'].includes(dbName)) {
          console.log(`      📂 数据库: ${dbName}`);
          
          try {
            await connection.execute(`USE \`${dbName}\``);
            const [tables] = await connection.execute('SHOW TABLES');
            
            // 查找用户相关的表
            for (const tableRow of tables) {
              const tableName = Object.values(tableRow)[0];
              
              try {
                const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
                const columnNames = columns.map(col => col.Field.toLowerCase());
                
                // 检查是否包含您的原始字段
                const targetFields = ['embyid', 'embyname', 'webname', 'webpassword'];
                const matchingFields = targetFields.filter(field => 
                  columnNames.includes(field.toLowerCase())
                );
                
                if (matchingFields.length >= 2) {
                  console.log(`         🎯 找到匹配表: ${tableName}`);
                  console.log(`         📋 匹配字段: ${matchingFields.join(', ')}`);
                  
                  const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
                  console.log(`         📊 记录数: ${count[0].count}`);
                  
                  if (count[0].count >= 15) {
                    console.log(`         🚀 这很可能是您的原始数据！`);
                    return { port, database: dbName, table: tableName, count: count[0].count };
                  }
                }
              } catch (error) {
                // 忽略表访问错误
              }
            }
          } catch (error) {
            // 忽略数据库访问错误
          }
        }
      }
      
      await connection.end();
      
    } catch (error) {
      console.log(`   ❌ 端口 ${port} 连接失败`);
    }
  }
  
  return null;
}

async function deepCheckCurrentDatabase() {
  console.log('深度检查当前数据库的所有可能性...');
  
  let connection = null;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    // 1. 检查是否有被重命名的表
    console.log('   🔍 检查可能被重命名的表...');
    const [tables] = await connection.execute('SHOW TABLES');
    
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      
      try {
        // 获取表的创建时间
        const [tableInfo] = await connection.execute(`
          SELECT CREATE_TIME, TABLE_ROWS 
          FROM information_schema.TABLES 
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        `, [dbConfig.database, tableName]);
        
        if (tableInfo.length > 0) {
          const createTime = tableInfo[0].CREATE_TIME;
          const rowCount = tableInfo[0].TABLE_ROWS;
          
          console.log(`      📋 ${tableName}: ${rowCount} 行, 创建于 ${createTime}`);
          
          // 如果表有较多数据，检查其结构
          if (rowCount > 10) {
            const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
            const columnNames = columns.map(col => col.Field);
            console.log(`         字段: ${columnNames.slice(0, 8).join(', ')}${columnNames.length > 8 ? '...' : ''}`);
          }
        }
      } catch (error) {
        // 忽略错误
      }
    }
    
    // 2. 检查是否有数据被软删除
    console.log('\n   🔍 检查软删除的数据...');
    const tablesWithData = ['users', 'emby_accounts', 'orders'];
    
    for (const tableName of tablesWithData) {
      try {
        const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
        const columnNames = columns.map(col => col.Field.toLowerCase());
        
        // 检查是否有软删除字段
        const softDeleteFields = ['deleted_at', 'is_deleted', 'status', 'disabled'];
        const hasSoftDelete = softDeleteFields.some(field => columnNames.includes(field));
        
        if (hasSoftDelete) {
          console.log(`      📋 ${tableName} 可能有软删除数据`);
          
          // 尝试查找被删除的数据
          for (const field of softDeleteFields) {
            if (columnNames.includes(field)) {
              try {
                const [deletedData] = await connection.execute(`
                  SELECT COUNT(*) as count FROM \`${tableName}\` 
                  WHERE \`${field}\` IS NOT NULL AND \`${field}\` != 'active'
                `);
                
                if (deletedData[0].count > 0) {
                  console.log(`         🗑️  发现 ${deletedData[0].count} 条可能被删除的记录 (${field})`);
                }
              } catch (error) {
                // 忽略查询错误
              }
            }
          }
        }
      } catch (error) {
        // 忽略表访问错误
      }
    }
    
    // 3. 检查是否有历史记录表
    console.log('\n   🔍 检查历史记录表...');
    const historyPatterns = ['history', 'log', 'audit', 'archive'];
    
    for (const pattern of historyPatterns) {
      const matchingTables = tables.filter(table => 
        Object.values(table)[0].toLowerCase().includes(pattern)
      );
      
      if (matchingTables.length > 0) {
        console.log(`      📚 发现 ${pattern} 相关表:`);
        for (const table of matchingTables) {
          const tableName = Object.values(table)[0];
          try {
            const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
            console.log(`         ${tableName}: ${count[0].count} 条记录`);
          } catch (error) {
            console.log(`         ${tableName}: 无法访问`);
          }
        }
      }
    }
    
  } catch (error) {
    console.error(`   ❌ 检查失败: ${error.message}`);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function checkDataRecoveryOptions() {
  console.log('检查数据恢复选项...');
  
  console.log('   💡 可能的数据恢复方案:');
  console.log('   ================================');
  console.log('   1. 🔄 从MySQL binlog恢复');
  console.log('   2. 📁 从服务器文件系统备份恢复');
  console.log('   3. 🌐 从旧系统直接导出');
  console.log('   4. 💾 从数据库快照恢复');
  console.log('   5. 📋 手动重建重要用户数据');
  
  console.log('\n   🚨 紧急恢复建议:');
  console.log('   ================================');
  console.log('   如果您的22个用户数据非常重要，建议:');
  console.log('   1. 立即联系服务器管理员');
  console.log('   2. 停止对数据库的写入操作');
  console.log('   3. 寻找任何可能的备份文件');
  console.log('   4. 检查是否有数据库快照');
  
  console.log('\n   📞 需要的信息:');
  console.log('   ================================');
  console.log('   请提供以下任何一项:');
  console.log('   - 数据库备份文件 (.sql, .dump)');
  console.log('   - 旧系统的数据导出文件');
  console.log('   - 服务器管理员联系方式');
  console.log('   - 或者您记得的重要用户信息');
}

async function main() {
  console.log('🚀 开始访问旧系统数据恢复流程...\n');
  
  await accessOldSystemData();
  
  console.log('\n✅ 数据恢复分析完成！');
  console.log('\n🎯 下一步行动:');
  console.log('================================');
  console.log('基于当前分析，您的原始22个用户数据可能:');
  console.log('1. 在服务器的备份文件中');
  console.log('2. 在旧管理系统的数据库中（需要直接访问）');
  console.log('3. 被新系统部署时覆盖了');
  console.log('');
  console.log('💡 建议立即行动:');
  console.log('1. 联系服务器管理员查找备份');
  console.log('2. 或者提供您记得的重要用户信息，我帮您手动重建');
  console.log('3. 或者告诉我其他可能的数据位置');
}

main().catch(console.error);
