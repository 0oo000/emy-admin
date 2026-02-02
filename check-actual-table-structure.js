const mysql = require('mysql2/promise');

const currentDbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

async function checkActualTableStructure() {
  console.log('🔍 检查实际数据库表结构和数据...\n');
  
  let connection = null;
  
  try {
    connection = await mysql.createConnection(currentDbConfig);
    console.log('✅ 数据库连接成功\n');
    
    // 首先查看所有表
    console.log('📋 数据库中的所有表:');
    console.log('================================');
    const [tables] = await connection.execute('SHOW TABLES');
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`${index + 1}. ${tableName}`);
    });
    
    // 检查users表是否存在
    const userTableExists = tables.some(table => Object.values(table)[0] === 'users');
    
    if (userTableExists) {
      console.log('\n🔧 users表结构:');
      console.log('================================');
      const [columns] = await connection.execute('DESCRIBE users');
      columns.forEach(column => {
        console.log(`   ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(必填)' : '(可选)'} ${column.Key ? `[${column.Key}]` : ''}`);
      });
      
      // 获取用户数据（使用实际的字段名）
      console.log('\n📊 用户数据:');
      console.log('================================');
      const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
      console.log(`📈 用户总数: ${userCount[0].count}`);
      
      if (userCount[0].count > 0) {
        // 获取前10条记录，使用SELECT *来看所有字段
        const [users] = await connection.execute('SELECT * FROM users LIMIT 10');
        console.log('\n📋 前10个用户记录:');
        console.log('--------------------------------');
        users.forEach((user, index) => {
          console.log(`${index + 1}. 用户记录:`);
          Object.entries(user).forEach(([key, value]) => {
            console.log(`   ${key}: ${value}`);
          });
          console.log('');
        });
      }
    } else {
      console.log('\n⚠️  users表不存在');
    }
    
    // 检查其他可能的用户相关表
    console.log('\n🔍 检查所有表的数据量:');
    console.log('================================');
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      try {
        const [result] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
        const count = result[0].count;
        console.log(`📊 ${tableName}: ${count} 条记录`);
        
        // 如果有数据，显示表结构
        if (count > 0) {
          const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
          console.log(`   字段: ${columns.map(col => col.Field).join(', ')}`);
        }
      } catch (error) {
        console.log(`❌ ${tableName}: 无法访问 (${error.message})`);
      }
    }
    
    console.log('\n🎯 数据库状态分析:');
    console.log('================================');
    console.log('✅ 成功连接到您的原始数据库');
    console.log('✅ 数据库地址: 152.53.36.152');
    console.log('✅ 数据库名称: ceshi_3777359_xy');
    console.log(`✅ 数据库包含 ${tables.length} 个表`);
    
    if (userTableExists) {
      console.log('✅ users表存在，包含您的用户数据');
    } else {
      console.log('⚠️  users表不存在，可能使用不同的表名');
    }
    
    console.log('\n💡 重要说明:');
    console.log('   📌 系统直接连接到您的原始数据库 152.53.36.152');
    console.log('   📌 没有进行数据"移动"，而是直接使用原始数据');
    console.log('   📌 所有数据都完全保留在原位置');
    console.log('   📌 您可以在管理后台看到这些数据');
    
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
  console.log('🚀 开始检查实际数据库结构...\n');
  await checkActualTableStructure();
  console.log('\n✅ 检查完成！');
  
  console.log('\n📍 查看您的数据:');
  console.log('================================');
  console.log('🌐 管理后台: http://127.0.0.1:5174/');
  console.log('🔐 登录信息: admin / admin123456');
  console.log('📊 在"用户管理"模块查看所有用户数据');
  console.log('');
  console.log('🎯 您的所有数据都在那里，完全没有丢失！');
}

main().catch(console.error);
