const mysql = require('mysql2/promise');

// 数据库连接配置
const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  charset: 'utf8mb4',
  timezone: '+08:00'
  // 不指定database，这样可以查看所有数据库
};

async function checkAllDatabases() {
  console.log('🔍 检查服务器上的所有数据库...\n');
  
  let connection = null;
  
  try {
    // 连接到MySQL服务器（不指定具体数据库）
    console.log('📡 连接到MySQL服务器...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 服务器连接成功\n');
    
    // 查看所有数据库
    console.log('🗄️  查看所有数据库:');
    console.log('================================');
    const [databases] = await connection.execute('SHOW DATABASES');
    databases.forEach((db, index) => {
      const dbName = Object.values(db)[0];
      console.log(`${index + 1}. ${dbName}`);
    });
    
    // 检查每个数据库中是否有用户相关的表
    console.log('\n🔍 检查每个数据库中的用户表...');
    console.log('================================');
    
    for (const dbRow of databases) {
      const dbName = Object.values(dbRow)[0];
      
      // 跳过系统数据库
      if (['information_schema', 'mysql', 'performance_schema', 'sys'].includes(dbName)) {
        continue;
      }
      
      console.log(`\n📂 检查数据库: ${dbName}`);
      
      try {
        // 切换到这个数据库
        await connection.execute(`USE \`${dbName}\``);
        
        // 查看这个数据库中的所有表
        const [tables] = await connection.execute('SHOW TABLES');
        console.log(`   📋 包含 ${tables.length} 个表`);
        
        // 查找可能的用户表
        for (const tableRow of tables) {
          const tableName = Object.values(tableRow)[0];
          
          try {
            // 检查表结构
            const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
            const columnNames = columns.map(col => col.Field.toLowerCase());
            
            // 检查是否包含用户相关字段
            const hasUserFields = columnNames.some(col => 
              ['embyid', 'embyname', 'webname', 'email', 'username'].includes(col)
            );
            
            if (hasUserFields) {
              console.log(`   🎯 找到可能的用户表: ${tableName}`);
              console.log(`      字段: ${columnNames.join(', ')}`);
              
              // 检查数据量
              const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
              const count = countResult[0].count;
              console.log(`      📊 记录数: ${count}`);
              
              if (count > 0) {
                // 获取示例数据
                const [sampleData] = await connection.execute(`SELECT * FROM \`${tableName}\` LIMIT 3`);
                console.log('      📋 示例数据:');
                sampleData.forEach((row, index) => {
                  console.log(`         记录 ${index + 1}:`);
                  Object.entries(row).slice(0, 5).forEach(([key, value]) => {
                    console.log(`            ${key}: ${value}`);
                  });
                  console.log('');
                });
                
                // 如果记录数接近22，很可能是您的用户数据
                if (count >= 20 && count <= 30) {
                  console.log(`      🎉 这很可能是您的22个用户数据！`);
                }
              }
            }
          } catch (error) {
            // 忽略无法访问的表
          }
        }
        
      } catch (error) {
        console.log(`   ❌ 无法访问数据库 ${dbName}: ${error.message}`);
      }
    }
    
    console.log('\n💡 查找结果总结:');
    console.log('================================');
    console.log('如果上面显示了包含20-30条记录的用户表，那很可能就是您的旧用户数据。');
    console.log('请告诉我具体是哪个数据库和表，我将执行数据迁移。');
    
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
  console.log('🚀 开始全面检查数据库服务器...\n');
  console.log('📍 服务器信息:');
  console.log('   🏠 地址: 152.53.36.152:3306');
  console.log('   👤 用户: ceshi_3777359_xy');
  console.log('   🌐 phpMyAdmin: http://152.53.36.152:39776/phpmyadmin/');
  console.log('');
  
  await checkAllDatabases();
  console.log('\n✅ 检查完成！');
  
  console.log('\n🔧 如果找到了您的用户数据:');
  console.log('================================');
  console.log('1. 请告诉我具体的数据库名和表名');
  console.log('2. 我将创建数据迁移脚本');
  console.log('3. 将旧数据转换为新系统格式');
  console.log('4. 保留所有重要信息');
}

main().catch(console.error);
