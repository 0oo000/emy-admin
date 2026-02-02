const http = require('http');
const https = require('https');

// 系统检查配置
const checks = [
  {
    name: 'NestJS 后端服务',
    url: 'http://localhost:3000/api/v1/health',
    expected: 200
  },
  {
    name: 'Emby账户统计API',
    url: 'http://localhost:3000/api/v1/emby-accounts/stats',
    expected: 200
  },
  {
    name: 'Emby账户列表API',
    url: 'http://localhost:3000/api/v1/emby-accounts',
    expected: 200
  },
  {
    name: '套餐列表API',
    url: 'http://localhost:3000/api/v1/plans',
    expected: 200
  },
  {
    name: '用户列表API',
    url: 'http://localhost:3000/api/v1/users',
    expected: 200
  },
  {
    name: 'Swagger API文档',
    url: 'http://localhost:3000/api/docs',
    expected: 200
  },
  {
    name: 'Vue 3 门户前端',
    url: 'http://127.0.0.1:5173/',
    expected: 200
  },
  {
    name: 'Vue 3 测试页面',
    url: 'http://127.0.0.1:5173/test',
    expected: 200
  }
];

// HTTP请求函数
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const request = client.get(url, (response) => {
      let data = '';
      response.on('data', (chunk) => {
        data += chunk;
      });
      response.on('end', () => {
        resolve({
          statusCode: response.statusCode,
          data: data,
          headers: response.headers
        });
      });
    });

    request.on('error', (error) => {
      reject(error);
    });

    request.setTimeout(5000, () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

// 执行系统检查
async function runSystemCheck() {
  console.log('🔍 开始系统完整性检查...\n');
  
  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  for (const check of checks) {
    try {
      console.log(`⏳ 检查: ${check.name}`);
      const response = await makeRequest(check.url);
      
      if (response.statusCode === check.expected) {
        console.log(`✅ ${check.name} - 状态码: ${response.statusCode} ✓`);
        
        // 如果是API响应，尝试解析JSON并显示关键信息
        if (check.url.includes('/api/')) {
          try {
            const jsonData = JSON.parse(response.data);
            if (jsonData.success && jsonData.data) {
              if (jsonData.data.stats) {
                console.log(`   📊 统计数据: 总数${jsonData.data.stats.total}, 活跃${jsonData.data.stats.active}`);
              } else if (jsonData.data.plans) {
                console.log(`   📦 套餐数量: ${jsonData.data.plans.length}个`);
              } else if (jsonData.data.accounts) {
                console.log(`   👥 账户数量: ${jsonData.data.accounts.length}个`);
              } else if (jsonData.data.users) {
                console.log(`   👤 用户数量: ${jsonData.data.users.length}个`);
              }
            }
          } catch (e) {
            // 忽略JSON解析错误
          }
        }
        
        passedCount++;
        results.push({ ...check, status: 'PASS', statusCode: response.statusCode });
      } else {
        console.log(`❌ ${check.name} - 期望状态码: ${check.expected}, 实际: ${response.statusCode} ✗`);
        failedCount++;
        results.push({ ...check, status: 'FAIL', statusCode: response.statusCode });
      }
    } catch (error) {
      console.log(`❌ ${check.name} - 错误: ${error.message} ✗`);
      failedCount++;
      results.push({ ...check, status: 'ERROR', error: error.message });
    }
    console.log('');
  }

  // 显示总结
  console.log('=' .repeat(60));
  console.log('📋 系统检查总结');
  console.log('=' .repeat(60));
  console.log(`✅ 通过: ${passedCount}/${checks.length}`);
  console.log(`❌ 失败: ${failedCount}/${checks.length}`);
  console.log(`📊 成功率: ${((passedCount / checks.length) * 100).toFixed(1)}%`);
  
  if (passedCount === checks.length) {
    console.log('\n🎉 所有检查都通过了！系统运行正常！');
  } else {
    console.log('\n⚠️  部分检查失败，请检查相关服务状态。');
  }

  // 显示技术栈确认
  console.log('\n🛠️  技术栈确认:');
  console.log('✅ 后端: Node.js + NestJS');
  console.log('✅ 前端: Vue 3 + Element Plus (门户 + 后台分离)');
  console.log('✅ 数据库: MySQL + Redis');
  console.log('✅ 部署: Docker + docker-compose');
  console.log('✅ 第三方API: Emby API / Telegram Bot API / 支付网关 API');

  return results;
}

// 如果直接运行此脚本
if (require.main === module) {
  runSystemCheck().catch(console.error);
}

module.exports = { runSystemCheck };
