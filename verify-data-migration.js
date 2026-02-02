const mysql = require('mysql2/promise');

// 测试数据库连接配置（您的旧数据）
const testDbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

// 本地数据库连接配置（当前系统）
const localDbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'emby_management',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

async function verifyDataMigration() {
  console.log('🔍 验证数据迁移状态...\n');
  
  let testConnection = null;
  let localConnection = null;
  
  try {
    // 连接到测试数据库（旧数据）
    console.log('📡 连接到远程测试数据库...');
    testConnection = await mysql.createConnection(testDbConfig);
    console.log('✅ 远程数据库连接成功');
    
    // 连接到本地数据库（当前系统）
    console.log('📡 连接到本地数据库...');
    localConnection = await mysql.createConnection(localDbConfig);
    console.log('✅ 本地数据库连接成功\n');
    
    // 检查远程数据库的用户数据
    console.log('🔍 检查远程数据库用户数据...');
    const [remoteUsers] = await testConnection.execute('SELECT COUNT(*) as count FROM users');
    const remoteUserCount = remoteUsers[0].count;
    console.log(`📊 远程数据库用户数量: ${remoteUserCount}`);
    
    // 获取远程数据库的一些示例用户
    const [remoteSampleUsers] = await testConnection.execute(
      'SELECT embyid, embyname, email, created_at FROM users ORDER BY created_at DESC LIMIT 5'
    );
    console.log('📋 远程数据库示例用户:');
    remoteSampleUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ID: ${user.embyid}, 名称: ${user.embyname}, 邮箱: ${user.email}, 创建时间: ${user.created_at}`);
    });
    
    // 检查本地数据库的用户数据
    console.log('\n🔍 检查本地数据库用户数据...');
    try {
      const [localUsers] = await localConnection.execute('SELECT COUNT(*) as count FROM users');
      const localUserCount = localUsers[0].count;
      console.log(`📊 本地数据库用户数量: ${localUserCount}`);
      
      if (localUserCount > 0) {
        // 获取本地数据库的一些示例用户
        const [localSampleUsers] = await localConnection.execute(
          'SELECT embyid, embyname, email, created_at FROM users ORDER BY created_at DESC LIMIT 5'
        );
        console.log('📋 本地数据库示例用户:');
        localSampleUsers.forEach((user, index) => {
          console.log(`   ${index + 1}. ID: ${user.embyid}, 名称: ${user.embyname}, 邮箱: ${user.email}, 创建时间: ${user.created_at}`);
        });
      }
      
      // 比较数据
      console.log('\n📊 数据迁移状态分析:');
      console.log('================================');
      
      if (localUserCount === 0) {
        console.log('⚠️  本地数据库为空 - 数据尚未迁移');
        console.log('💡 建议: 需要将远程数据库的数据迁移到本地数据库');
      } else if (localUserCount < remoteUserCount) {
        console.log('⚠️  本地数据库数据不完整 - 部分数据缺失');
        console.log(`📈 远程数据库: ${remoteUserCount} 用户`);
        console.log(`📉 本地数据库: ${localUserCount} 用户`);
        console.log(`❌ 缺失: ${remoteUserCount - localUserCount} 用户`);
      } else if (localUserCount === remoteUserCount) {
        console.log('✅ 数据迁移完成 - 用户数量匹配');
        console.log(`📊 两个数据库都有 ${localUserCount} 个用户`);
      } else {
        console.log('🤔 本地数据库用户数量超过远程数据库');
        console.log(`📈 本地数据库: ${localUserCount} 用户`);
        console.log(`📉 远程数据库: ${remoteUserCount} 用户`);
      }
      
    } catch (localError) {
      console.log('❌ 本地数据库表不存在或连接失败');
      console.log('💡 可能需要先创建数据库表结构');
      console.log(`错误详情: ${localError.message}`);
    }
    
    // 检查当前系统使用的数据库配置
    console.log('\n🔧 当前系统数据库配置检查:');
    console.log('================================');
    
    // 检查环境变量
    const currentDbHost = process.env.DB_HOST || 'localhost';
    const currentDbName = process.env.DB_NAME || 'emby_management';
    const currentDbUser = process.env.DB_USER || 'root';
    
    console.log(`🏠 数据库主机: ${currentDbHost}`);
    console.log(`🗄️  数据库名称: ${currentDbName}`);
    console.log(`👤 数据库用户: ${currentDbUser}`);
    
    if (currentDbHost === '152.53.36.152') {
      console.log('✅ 系统配置为使用远程数据库 - 直接使用旧数据');
    } else {
      console.log('⚠️  系统配置为使用本地数据库 - 需要数据迁移');
    }
    
  } catch (error) {
    console.error('❌ 数据库连接或查询失败:', error.message);
  } finally {
    // 关闭连接
    if (testConnection) {
      await testConnection.end();
      console.log('\n🔌 远程数据库连接已关闭');
    }
    if (localConnection) {
      await localConnection.end();
      console.log('🔌 本地数据库连接已关闭');
    }
  }
}

async function main() {
  console.log('🚀 开始验证数据迁移状态...\n');
  await verifyDataMigration();
  console.log('\n✅ 验证完成！');
}

main().catch(console.error);
