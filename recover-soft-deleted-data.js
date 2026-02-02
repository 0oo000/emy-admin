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

async function recoverSoftDeletedData() {
  console.log('🔍 检查和恢复软删除的数据...\n');
  
  let connection = null;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功\n');
    
    // 1. 检查users表中的软删除数据
    console.log('👥 检查users表中的软删除数据...');
    console.log('================================');
    
    // 查看所有状态不是active的用户
    const [suspendedUsers] = await connection.execute(`
      SELECT * FROM users 
      WHERE status != 'active' OR status IS NULL
      ORDER BY created_at DESC
    `);
    
    console.log(`发现 ${suspendedUsers.length} 个非活跃用户:`);
    suspendedUsers.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   邮箱: ${user.email}`);
      console.log(`   状态: ${user.status}`);
      console.log(`   角色: ${user.role}`);
      console.log(`   创建时间: ${user.created_at}`);
      console.log(`   更新时间: ${user.updated_at}`);
      console.log('');
    });
    
    // 2. 检查emby_accounts表中的软删除数据
    console.log('📺 检查emby_accounts表中的软删除数据...');
    console.log('================================');
    
    const [deletedEmbyAccounts] = await connection.execute(`
      SELECT * FROM emby_accounts 
      WHERE status != 'active' OR status IS NULL
      ORDER BY created_at DESC
    `);
    
    console.log(`发现 ${deletedEmbyAccounts.length} 个非活跃Emby账户:`);
    deletedEmbyAccounts.forEach((account, index) => {
      console.log(`${index + 1}. ID: ${account.id}`);
      console.log(`   用户名: ${account.username}`);
      console.log(`   显示名: ${account.display_name}`);
      console.log(`   所有者ID: ${account.owner_user_id}`);
      console.log(`   状态: ${account.status}`);
      console.log(`   过期时间: ${account.expires_at}`);
      console.log(`   创建时间: ${account.created_at}`);
      console.log('');
    });
    
    // 3. 检查orders表中的软删除数据
    console.log('📋 检查orders表中的软删除数据...');
    console.log('================================');
    
    const [deletedOrders] = await connection.execute(`
      SELECT * FROM orders 
      WHERE status IS NULL OR status = ''
      ORDER BY created_at DESC
    `);
    
    console.log(`发现 ${deletedOrders.length} 个状态异常的订单:`);
    deletedOrders.forEach((order, index) => {
      console.log(`${index + 1}. ID: ${order.id}`);
      console.log(`   用户ID: ${order.user_id}`);
      console.log(`   套餐ID: ${order.plan_id}`);
      console.log(`   金额: ${order.amount}`);
      console.log(`   状态: "${order.status}"`);
      console.log(`   支付方式: ${order.payment_method}`);
      console.log(`   创建时间: ${order.created_at}`);
      console.log('');
    });
    
    // 4. 检查是否有其他可能包含原始数据的记录
    console.log('🔍 检查所有用户数据的详细信息...');
    console.log('================================');
    
    const [allUsers] = await connection.execute(`
      SELECT * FROM users 
      ORDER BY created_at ASC
    `);
    
    console.log(`数据库中总共有 ${allUsers.length} 个用户:`);
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id} | 邮箱: ${user.email} | 状态: ${user.status} | 创建: ${user.created_at}`);
    });
    
    // 5. 检查是否有任何表包含类似您原始数据的字段
    console.log('\n🔍 检查是否有包含原始字段的数据...');
    console.log('================================');
    
    // 检查所有表是否有可能的原始数据字段
    const [tables] = await connection.execute('SHOW TABLES');
    
    for (const tableRow of tables) {
      const tableName = Object.values(tableRow)[0];
      
      try {
        const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
        const columnNames = columns.map(col => col.Field.toLowerCase());
        
        // 检查是否包含您截图中的字段
        const originalFields = ['embyid', 'embyname', 'webname', 'webpassword', 'expiration_time'];
        const matchingFields = originalFields.filter(field => 
          columnNames.includes(field.toLowerCase())
        );
        
        if (matchingFields.length > 0) {
          console.log(`🎯 表 ${tableName} 包含原始字段: ${matchingFields.join(', ')}`);
          
          const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
          console.log(`   记录数: ${count[0].count}`);
          
          if (count[0].count > 0) {
            const [sampleData] = await connection.execute(`SELECT * FROM \`${tableName}\` LIMIT 3`);
            console.log('   示例数据:');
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
        // 忽略表访问错误
      }
    }
    
    // 6. 提供数据恢复选项
    console.log('\n💡 数据恢复选项分析:');
    console.log('================================');
    
    if (suspendedUsers.length > 0 || deletedEmbyAccounts.length > 0) {
      console.log('✅ 发现了一些非活跃的用户和账户数据');
      console.log('🔧 可以尝试恢复这些数据');
      console.log('');
      
      console.log('🚀 立即恢复选项:');
      console.log('1. 恢复所有被暂停的用户账户');
      console.log('2. 恢复所有被删除的Emby账户');
      console.log('3. 修复订单状态');
      console.log('4. 重建用户关联关系');
      
      // 询问是否要恢复数据
      console.log('\n❓ 是否要立即恢复这些数据？');
      console.log('如果确认，我将:');
      console.log('- 将暂停的用户状态改为active');
      console.log('- 恢复被删除的Emby账户');
      console.log('- 修复相关的订单和钱包数据');
      
    } else {
      console.log('❌ 没有发现明显的软删除数据');
      console.log('💡 您的原始数据可能:');
      console.log('1. 在数据库备份文件中');
      console.log('2. 被完全覆盖了');
      console.log('3. 在其他数据库或表中');
      console.log('');
      console.log('🔧 建议的下一步:');
      console.log('1. 联系服务器管理员查找备份');
      console.log('2. 提供您记得的用户信息，手动重建');
      console.log('3. 从旧系统导出数据（如果可访问）');
    }
    
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

async function main() {
  console.log('🚀 开始检查和恢复软删除数据...\n');
  console.log('🎯 目标: 查找您的22个原始用户数据');
  console.log('🔍 方法: 检查被软删除或状态异常的数据\n');
  
  await recoverSoftDeletedData();
  console.log('\n✅ 软删除数据检查完成！');
}

main().catch(console.error);
