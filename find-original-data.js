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

async function findOriginalData() {
  console.log('🔍 深度搜索您的原始用户数据...\n');
  
  let connection = null;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功\n');
    
    // 1. 检查是否有备份表
    console.log('🔍 1. 检查备份表...');
    const [tables] = await connection.execute('SHOW TABLES');
    const backupTables = tables.filter(table => {
      const tableName = Object.values(table)[0].toLowerCase();
      return tableName.includes('backup') || 
             tableName.includes('old') || 
             tableName.includes('bak') ||
             tableName.includes('_20') || // 可能包含日期
             tableName.includes('users_') ||
             tableName.includes('user_');
    });
    
    console.log(`找到 ${backupTables.length} 个可能的备份表:`);
    for (const table of backupTables) {
      const tableName = Object.values(table)[0];
      console.log(`   📋 ${tableName}`);
      
      try {
        const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
        console.log(`      记录数: ${count[0].count}`);
        
        if (count[0].count > 0) {
          const [sample] = await connection.execute(`SELECT * FROM \`${tableName}\` LIMIT 1`);
          if (sample.length > 0) {
            console.log(`      字段: ${Object.keys(sample[0]).join(', ')}`);
          }
        }
      } catch (error) {
        console.log(`      ❌ 无法访问: ${error.message}`);
      }
    }
    
    // 2. 检查是否有其他可能的用户表名
    console.log('\n🔍 2. 检查可能的用户表名...');
    const possibleUserTableNames = [
      'user', 'users', 'member', 'members', 'account', 'accounts',
      'emby_user', 'emby_users', 'web_user', 'web_users',
      'customer', 'customers', 'client', 'clients'
    ];
    
    for (const tableName of possibleUserTableNames) {
      try {
        const [result] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
        if (result[0].count > 0) {
          console.log(`✅ 找到表: ${tableName} (${result[0].count} 条记录)`);
          
          // 检查字段结构
          const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
          const fieldNames = columns.map(col => col.Field);
          console.log(`   字段: ${fieldNames.join(', ')}`);
          
          // 如果字段包含您截图中的字段，这可能是您的数据
          const targetFields = ['embyid', 'embyname', 'webname', 'webpassword', 'expiration_time'];
          const matchingFields = targetFields.filter(field => 
            fieldNames.some(f => f.toLowerCase() === field.toLowerCase())
          );
          
          if (matchingFields.length > 0) {
            console.log(`   🎯 匹配字段: ${matchingFields.join(', ')}`);
            console.log(`   🚀 这很可能是您的原始数据！`);
            
            // 显示示例数据
            const [sampleData] = await connection.execute(`SELECT * FROM \`${tableName}\` LIMIT 3`);
            console.log('   📋 示例数据:');
            sampleData.forEach((row, index) => {
              console.log(`      记录 ${index + 1}:`);
              Object.entries(row).forEach(([key, value]) => {
                console.log(`         ${key}: ${value}`);
              });
              console.log('');
            });
          }
        }
      } catch (error) {
        // 表不存在，继续检查下一个
      }
    }
    
    // 3. 检查数据库中是否有任何包含大量记录的表
    console.log('\n🔍 3. 检查所有表的记录数...');
    const allTables = [];
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      try {
        const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
        allTables.push({ name: tableName, count: count[0].count });
      } catch (error) {
        allTables.push({ name: tableName, count: 0 });
      }
    }
    
    // 按记录数排序
    allTables.sort((a, b) => b.count - a.count);
    console.log('📊 按记录数排序的表:');
    allTables.forEach(table => {
      console.log(`   ${table.name}: ${table.count} 条记录`);
    });
    
    // 4. 检查是否有任何表包含邮箱字段且记录数接近22
    console.log('\n🔍 4. 查找包含邮箱字段的表...');
    for (const table of allTables) {
      if (table.count >= 15 && table.count <= 50) { // 可能的用户数量范围
        try {
          const [columns] = await connection.execute(`DESCRIBE \`${table.name}\``);
          const hasEmailField = columns.some(col => 
            col.Field.toLowerCase().includes('email') || 
            col.Field.toLowerCase().includes('mail')
          );
          
          if (hasEmailField) {
            console.log(`🎯 可能的用户表: ${table.name} (${table.count} 条记录)`);
            
            // 显示字段和示例数据
            const fieldNames = columns.map(col => col.Field);
            console.log(`   字段: ${fieldNames.join(', ')}`);
            
            const [sampleData] = await connection.execute(`SELECT * FROM \`${table.name}\` LIMIT 2`);
            console.log('   示例数据:');
            sampleData.forEach((row, index) => {
              console.log(`      记录 ${index + 1}:`);
              Object.entries(row).slice(0, 5).forEach(([key, value]) => {
                console.log(`         ${key}: ${value}`);
              });
              console.log('');
            });
          }
        } catch (error) {
          // 忽略错误
        }
      }
    }
    
    // 5. 尝试查找可能的数据库转储或备份
    console.log('\n🔍 5. 检查是否有数据库转储信息...');
    try {
      // 检查MySQL的binlog或其他可能的恢复信息
      const [processlist] = await connection.execute('SHOW PROCESSLIST');
      console.log(`当前数据库连接数: ${processlist.length}`);
      
      const [variables] = await connection.execute("SHOW VARIABLES LIKE 'datadir'");
      if (variables.length > 0) {
        console.log(`数据目录: ${variables[0].Value}`);
      }
    } catch (error) {
      console.log('无法获取数据库系统信息');
    }
    
    console.log('\n💡 数据恢复建议:');
    console.log('================================');
    console.log('基于搜索结果，建议以下恢复方案:');
    console.log('');
    console.log('1. 🔍 如果找到了匹配的备份表，我可以立即恢复数据');
    console.log('2. 📁 检查服务器上是否有数据库备份文件 (.sql, .dump)');
    console.log('3. 🌐 从旧管理系统 https://ceshi.3777357.xyz 导出数据');
    console.log('4. 📞 联系服务器管理员查找数据库备份');
    console.log('5. 💾 检查是否有自动备份或快照');
    
    console.log('\n🚨 重要提醒:');
    console.log('如果上面显示了任何包含20+条记录且有邮箱字段的表，');
    console.log('请告诉我表名，我将立即恢复您的数据！');
    
  } catch (error) {
    console.error('❌ 搜索失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

async function main() {
  console.log('🚀 开始深度搜索您的原始数据...\n');
  console.log('🎯 目标: 找到您的22个用户数据');
  console.log('📋 特征: 包含embyid, embyname, email等字段\n');
  
  await findOriginalData();
  console.log('\n✅ 搜索完成！');
}

main().catch(console.error);
