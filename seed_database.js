const mysql = require('mysql2/promise');

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: '152.53.36.152',
      user: 'ceshi_3777359_xy',
      password: 'WbcSWhWxmks4576K',
      database: 'ceshi_3777359_xy'
    });

    console.log('✅ 数据库连接成功');

    // 1. 插入测试用户
    console.log('\n📝 插入测试用户...');
    await connection.execute(`
      INSERT IGNORE INTO users (id, email, password_hash, role, status, tg_id, tg_username, created_at, updated_at) 
      VALUES 
      (1, 'admin@emby.local', '$2b$12$LQv3c1yqBwEHxPuNYkGGaOzjTg5RGdqMVceAEVzw6XuP7wkcwj9jq', 'admin', 'active', '123456789', 'admin_user', NOW(), NOW()),
      (2, 'user1@test.com', '$2b$12$LQv3c1yqBwEHxPuNYkGGaOzjTg5RGdqMVceAEVzw6XuP7wkcwj9jq', 'user', 'active', '987654321', 'test_user1', NOW(), NOW()),
      (3, 'agent1@test.com', '$2b$12$LQv3c1yqBwEHxPuNYkGGaOzjTg5RGdqMVceAEVzw6XuP7wkcwj9jq', 'agent', 'active', '555666777', 'agent_user1', NOW(), NOW())
    `);

    // 2. 插入测试计划
    console.log('📝 插入测试计划...');
    await connection.execute(`
      INSERT IGNORE INTO plans (id, name, description, price, duration_days, max_devices, features, status, created_at, updated_at)
      VALUES 
      (1, '基础套餐', '适合个人用户的基础套餐', 29.99, 30, 2, '["高清播放", "移动端支持"]', 'active', NOW(), NOW()),
      (2, '标准套餐', '适合家庭用户的标准套餐', 59.99, 30, 5, '["4K播放", "多设备同步", "离线下载"]', 'active', NOW(), NOW()),
      (3, '高级套餐', '适合重度用户的高级套餐', 99.99, 30, 10, '["4K播放", "多设备同步", "离线下载", "优先支持"]', 'active', NOW(), NOW())
    `);

    // 3. 插入测试Emby账户
    console.log('📝 插入测试Emby账户...');
    await connection.execute(`
      INSERT IGNORE INTO emby_accounts (id, username, display_name, owner_user_id, plan_id, status, expires_at, cluster_id, notes, created_at, updated_at)
      VALUES 
      (1, 'testuser001', '测试用户001', 2, 1, 'active', DATE_ADD(NOW(), INTERVAL 30 DAY), 1, '测试账户 - 基础套餐', NOW(), NOW()),
      (2, 'testuser002', '测试用户002', 2, 2, 'active', DATE_ADD(NOW(), INTERVAL 25 DAY), 1, '测试账户 - 标准套餐', NOW(), NOW()),
      (3, 'testuser003', '测试用户003', 3, 3, 'suspended', DATE_ADD(NOW(), INTERVAL 20 DAY), 2, '测试账户 - 已暂停', NOW(), NOW()),
      (4, 'expireduser001', '过期用户001', 2, 1, 'expired', DATE_SUB(NOW(), INTERVAL 5 DAY), 1, '测试账户 - 已过期', NOW(), NOW())
    `);

    // 4. 插入测试订单
    console.log('📝 插入测试订单...');
    await connection.execute(`
      INSERT IGNORE INTO orders (id, user_id, plan_id, amount, status, payment_method, payment_id, expires_at, created_at, updated_at)
      VALUES 
      (1, 2, 1, 29.99, 'completed', 'alipay', 'pay_123456789', DATE_ADD(NOW(), INTERVAL 30 DAY), NOW(), NOW()),
      (2, 2, 2, 59.99, 'completed', 'wechat', 'pay_987654321', DATE_ADD(NOW(), INTERVAL 25 DAY), NOW(), NOW()),
      (3, 3, 3, 99.99, 'pending', 'alipay', 'pay_555666777', DATE_ADD(NOW(), INTERVAL 20 DAY), NOW(), NOW())
    `);

    // 5. 插入代理商资料
    console.log('📝 插入代理商资料...');
    await connection.execute(`
      INSERT IGNORE INTO agent_profiles (id, user_id, level, commission_rate, status, created_at, updated_at)
      VALUES
      (1, 3, 1, 0.15, 'active', NOW(), NOW())
    `);

    // 6. 插入钱包账户
    console.log('📝 插入钱包账户...');
    await connection.execute(`
      INSERT IGNORE INTO wallet_accounts (id, user_id, role_type, balance, frozen_balance, currency, status, created_at, updated_at)
      VALUES
      (1, 2, 'user', 100.00, 0.00, 'CNY', 'normal', NOW(), NOW()),
      (2, 3, 'agent', 250.50, 0.00, 'CNY', 'normal', NOW(), NOW())
    `);

    // 验证数据
    console.log('\n📊 验证插入的数据:');
    
    const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
    console.log(`用户数量: ${users[0].count}`);
    
    const [plans] = await connection.execute('SELECT COUNT(*) as count FROM plans');
    console.log(`计划数量: ${plans[0].count}`);
    
    const [accounts] = await connection.execute('SELECT COUNT(*) as count FROM emby_accounts');
    console.log(`Emby账户数量: ${accounts[0].count}`);
    
    const [orders] = await connection.execute('SELECT COUNT(*) as count FROM orders');
    console.log(`订单数量: ${orders[0].count}`);

    // 显示账户统计
    const [stats] = await connection.execute(`
      SELECT 
        (SELECT COUNT(*) FROM emby_accounts) as total,
        (SELECT COUNT(*) FROM emby_accounts WHERE status = 'active') as active,
        (SELECT COUNT(*) FROM emby_accounts WHERE status = 'suspended') as suspended,
        (SELECT COUNT(*) FROM emby_accounts WHERE expires_at < NOW()) as expired
    `);
    
    console.log('\n📈 Emby账户统计:');
    console.log(`总数: ${stats[0].total}`);
    console.log(`活跃: ${stats[0].active}`);
    console.log(`暂停: ${stats[0].suspended}`);
    console.log(`过期: ${stats[0].expired}`);

    await connection.end();
    console.log('\n🎉 数据库种子数据插入完成！');
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
  }
}

seedDatabase();
