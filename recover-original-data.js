const mysql = require('mysql2/promise');
const https = require('https');
const http = require('http');

const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

// 尝试连接到旧管理系统
async function tryOldSystemConnection() {
  console.log('🌐 尝试连接旧管理系统...');
  
  const oldSystemUrls = [
    'https://ceshi.3777357.xyz',
    'http://ceshi.3777357.xyz',
    'https://ceshi.3777357.xyz/api',
    'http://ceshi.3777357.xyz/api',
    'https://ceshi.3777357.xyz/admin',
    'http://ceshi.3777357.xyz/admin'
  ];
  
  for (const url of oldSystemUrls) {
    try {
      console.log(`   尝试连接: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      if (response.ok) {
        console.log(`   ✅ 连接成功: ${url}`);
        const content = await response.text();
        console.log(`   📄 内容长度: ${content.length} 字符`);
        
        // 检查是否包含登录表单或API端点
        if (content.includes('login') || content.includes('admin') || content.includes('api')) {
          console.log(`   🎯 发现可能的管理界面或API`);
          return { url, content };
        }
      }
    } catch (error) {
      console.log(`   ❌ 连接失败: ${error.message}`);
    }
  }
  
  return null;
}

// 尝试不同的数据库连接方式
async function tryDifferentDatabaseConnections() {
  console.log('\n🔍 尝试不同的数据库连接方式...');
  
  // 可能的数据库名称
  const possibleDatabases = [
    'ceshi_3777359_xy',
    'ceshi_3777357_xy', // 注意这里的数字差异
    'emby',
    'emby_admin',
    'web_admin',
    'user_management',
    'ceshi'
  ];
  
  for (const dbName of possibleDatabases) {
    try {
      console.log(`   尝试数据库: ${dbName}`);
      
      const testConfig = { ...dbConfig, database: dbName };
      const connection = await mysql.createConnection(testConfig);
      
      // 检查是否有用户相关的表
      const [tables] = await connection.execute('SHOW TABLES');
      console.log(`   ✅ 连接成功，包含 ${tables.length} 个表`);
      
      // 查找用户表
      for (const tableRow of tables) {
        const tableName = Object.values(tableRow)[0];
        
        try {
          const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);
          const columnNames = columns.map(col => col.Field.toLowerCase());
          
          // 检查是否包含您截图中的字段
          const targetFields = ['embyid', 'embyname', 'webname', 'email'];
          const matchingFields = targetFields.filter(field => 
            columnNames.includes(field.toLowerCase())
          );
          
          if (matchingFields.length >= 2) {
            console.log(`   🎯 找到匹配表: ${tableName}`);
            console.log(`   📋 匹配字段: ${matchingFields.join(', ')}`);
            
            const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
            console.log(`   📊 记录数: ${count[0].count}`);
            
            if (count[0].count >= 15) {
              console.log(`   🚀 这很可能是您的原始数据！`);
              
              // 获取示例数据
              const [sampleData] = await connection.execute(`SELECT * FROM \`${tableName}\` LIMIT 3`);
              console.log('   📋 示例数据:');
              sampleData.forEach((row, index) => {
                console.log(`      记录 ${index + 1}:`);
                Object.entries(row).slice(0, 6).forEach(([key, value]) => {
                  console.log(`         ${key}: ${value}`);
                });
                console.log('');
              });
              
              await connection.end();
              return { database: dbName, table: tableName, count: count[0].count };
            }
          }
        } catch (error) {
          // 忽略表访问错误
        }
      }
      
      await connection.end();
      
    } catch (error) {
      console.log(`   ❌ 数据库 ${dbName} 连接失败: ${error.message}`);
    }
  }
  
  return null;
}

// 检查服务器文件系统中的备份
async function checkServerBackups() {
  console.log('\n📁 检查可能的服务器备份位置...');
  
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    // 尝试查看MySQL数据目录
    const [variables] = await connection.execute("SHOW VARIABLES LIKE 'datadir'");
    if (variables.length > 0) {
      console.log(`   📂 MySQL数据目录: ${variables[0].Value}`);
    }
    
    // 检查是否有备份相关的表或视图
    const [tables] = await connection.execute('SHOW TABLES');
    const backupRelated = tables.filter(table => {
      const name = Object.values(table)[0].toLowerCase();
      return name.includes('backup') || name.includes('dump') || name.includes('export');
    });
    
    if (backupRelated.length > 0) {
      console.log('   📋 发现备份相关的表:');
      for (const table of backupRelated) {
        const tableName = Object.values(table)[0];
        console.log(`      ${tableName}`);
        
        try {
          const [count] = await connection.execute(`SELECT COUNT(*) as count FROM \`${tableName}\``);
          console.log(`         记录数: ${count[0].count}`);
        } catch (error) {
          console.log(`         无法访问`);
        }
      }
    }
    
    // 尝试查看是否有binlog信息
    try {
      const [binlogs] = await connection.execute('SHOW BINARY LOGS');
      if (binlogs.length > 0) {
        console.log(`   📜 发现 ${binlogs.length} 个二进制日志文件`);
        console.log('   💡 可能可以从binlog恢复数据');
      }
    } catch (error) {
      console.log('   ❌ 无法访问二进制日志');
    }
    
  } catch (error) {
    console.log(`   ❌ 检查失败: ${error.message}`);
  } finally {
    await connection.end();
  }
}

// 创建数据恢复计划
async function createRecoveryPlan() {
  console.log('\n📋 创建数据恢复计划...');
  
  console.log('🎯 基于您的需求，我们需要找到包含以下字段的原始数据:');
  console.log('   - embyid (Emby用户ID)');
  console.log('   - embyname (Emby用户名)');
  console.log('   - email (邮箱地址)');
  console.log('   - webname (网站用户名)');
  console.log('   - webpassword (网站密码)');
  console.log('   - expiration_time (过期时间)');
  console.log('   - disabled (禁用状态)');
  
  console.log('\n🔧 可能的恢复方案:');
  console.log('================================');
  console.log('1. 📊 从旧管理系统数据库导出');
  console.log('   - 登录旧管理系统');
  console.log('   - 导出用户数据');
  console.log('   - 转换为新系统格式');
  
  console.log('\n2. 🗄️ 从数据库备份恢复');
  console.log('   - 查找.sql备份文件');
  console.log('   - 恢复到临时数据库');
  console.log('   - 迁移到新系统');
  
  console.log('\n3. 🌐 通过旧系统API获取');
  console.log('   - 连接旧管理系统API');
  console.log('   - 批量导出用户数据');
  console.log('   - 自动迁移到新系统');
  
  console.log('\n4. 📞 联系服务器管理员');
  console.log('   - 请求数据库完整备份');
  console.log('   - 或者提供数据库访问权限');
  console.log('   - 专业数据恢复服务');
  
  console.log('\n🚨 紧急恢复选项:');
  console.log('如果您有以下任何信息，我可以立即开始恢复:');
  console.log('   📄 .sql备份文件');
  console.log('   🔑 旧管理系统登录凭据');
  console.log('   🗄️ 数据库完整转储');
  console.log('   📋 用户数据Excel/CSV文件');
}

async function main() {
  console.log('🚀 开始全面数据恢复流程...\n');
  console.log('🎯 目标: 恢复您的22个原始用户数据');
  console.log('📋 来源: 旧管理系统 https://ceshi.3777357.xyz\n');
  
  // 1. 尝试连接旧系统
  const oldSystemResult = await tryOldSystemConnection();
  
  // 2. 尝试不同数据库
  const databaseResult = await tryDifferentDatabaseConnections();
  
  // 3. 检查服务器备份
  await checkServerBackups();
  
  // 4. 创建恢复计划
  await createRecoveryPlan();
  
  console.log('\n✅ 数据恢复分析完成！');
  
  if (databaseResult) {
    console.log('\n🎉 发现可能的原始数据！');
    console.log(`   数据库: ${databaseResult.database}`);
    console.log(`   表名: ${databaseResult.table}`);
    console.log(`   记录数: ${databaseResult.count}`);
    console.log('\n请确认这是否是您的原始数据，我将立即开始迁移！');
  } else {
    console.log('\n💡 下一步建议:');
    console.log('请提供以下任何一项来恢复您的数据:');
    console.log('1. 旧管理系统的登录账号密码');
    console.log('2. 数据库备份文件(.sql)');
    console.log('3. 用户数据导出文件');
    console.log('4. 或者告诉我其他可能的数据位置');
  }
}

main().catch(console.error);
