const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function fixAdminPassword() {
  try {
    const connection = await mysql.createConnection({
      host: '152.53.36.152',
      user: 'ceshi_3777359_xy',
      password: 'WbcSWhWxmks4576K',
      database: 'ceshi_3777359_xy'
    });

    console.log('✅ 数据库连接成功');

    // 生成新的密码哈希
    const password = 'admin123456';
    const hash = await bcrypt.hash(password, 12);
    
    console.log(`\n📝 生成的密码哈希: ${hash}`);

    // 更新管理员密码
    await connection.execute(`
      UPDATE users 
      SET password_hash = ? 
      WHERE email = 'admin@emby.local'
    `, [hash]);

    console.log('✅ 管理员密码已更新');
    console.log('\n登录信息:');
    console.log('  邮箱: admin@emby.local');
    console.log('  密码: admin123456');

    await connection.end();
  } catch (error) {
    console.error('❌ 错误:', error.message);
  }
}

fixAdminPassword();

