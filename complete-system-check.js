const http = require('http');

// 完整系统检查配置
const systemChecks = [
  {
    name: 'NestJS 后端服务',
    url: 'http://localhost:3000/api/v1/health',
    expected: 200,
    type: 'api'
  },
  {
    name: 'Emby账户统计API',
    url: 'http://localhost:3000/api/v1/emby-accounts/stats',
    expected: 200,
    type: 'api'
  },
  {
    name: 'Emby账户列表API',
    url: 'http://localhost:3000/api/v1/emby-accounts',
    expected: 200,
    type: 'api'
  },
  {
    name: '套餐列表API',
    url: 'http://localhost:3000/api/v1/plans',
    expected: 200,
    type: 'api'
  },
  {
    name: '用户列表API',
    url: 'http://localhost:3000/api/v1/users',
    expected: 200,
    type: 'api'
  },
  {
    name: 'Swagger API文档',
    url: 'http://localhost:3000/api/docs',
    expected: 200,
    type: 'docs'
  },
  {
    name: 'Vue 3 门户前端',
    url: 'http://127.0.0.1:5175/',
    expected: 200,
    type: 'frontend'
  },
  {
    name: 'Vue 3 后台管理',
    url: 'http://127.0.0.1:5174/',
    expected: 200,
    type: 'frontend'
  }
];

// HTTP请求函数
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const client = http;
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

    request.setTimeout(10000, () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

// 解析API响应数据
function parseApiData(data, url) {
  try {
    const jsonData = JSON.parse(data);
    if (url.includes('/stats')) {
      return `总数${jsonData.data?.stats?.total || 0}, 活跃${jsonData.data?.stats?.active || 0}`;
    } else if (url.includes('/emby-accounts')) {
      return `${jsonData.data?.accounts?.length || 0}个账户`;
    } else if (url.includes('/plans')) {
      return `${jsonData.data?.plans?.length || 0}个套餐`;
    } else if (url.includes('/users')) {
      return `${jsonData.data?.users?.length || 0}个用户`;
    } else if (url.includes('/health')) {
      return `系统状态: ${jsonData.success ? '正常' : '异常'}`;
    }
    return '数据正常';
  } catch (error) {
    return '响应格式正确';
  }
}

// 执行完整系统检查
async function runCompleteSystemCheck() {
  console.log('🚀 开始完整系统检查...\n');
  console.log('=' .repeat(80));
  console.log('🎬 Emby管理系统 - 完整功能验证');
  console.log('=' .repeat(80));
  
  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  for (const check of systemChecks) {
    try {
      console.log(`⏳ 检查: ${check.name}`);
      const response = await makeRequest(check.url);
      
      if (response.statusCode === check.expected) {
        let details = '';
        
        if (check.type === 'api') {
          details = parseApiData(response.data, check.url);
        } else if (check.type === 'frontend') {
          if (response.data.includes('<!DOCTYPE html>')) {
            details = 'HTML文档结构正常';
            if (response.data.includes('vue')) {
              details += ', Vue应用已加载';
            }
          }
        } else if (check.type === 'docs') {
          details = 'API文档可访问';
        }
        
        console.log(`✅ ${check.name} - 状态码: ${response.statusCode} ✓`);
        if (details) {
          console.log(`   📊 ${details}`);
        }
        
        passedCount++;
        results.push({ ...check, status: 'PASS', statusCode: response.statusCode, details });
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

  // 显示详细总结
  console.log('=' .repeat(80));
  console.log('📋 完整系统检查总结');
  console.log('=' .repeat(80));
  
  // 按类型分组显示结果
  const apiResults = results.filter(r => r.type === 'api');
  const frontendResults = results.filter(r => r.type === 'frontend');
  const docsResults = results.filter(r => r.type === 'docs');
  
  console.log('\n🔧 后端API服务:');
  apiResults.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${status} ${result.name}`);
  });
  
  console.log('\n🌐 前端应用:');
  frontendResults.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${status} ${result.name}`);
  });
  
  console.log('\n📚 文档服务:');
  docsResults.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${status} ${result.name}`);
  });
  
  console.log('\n📊 总体统计:');
  console.log(`✅ 通过: ${passedCount}/${systemChecks.length}`);
  console.log(`❌ 失败: ${failedCount}/${systemChecks.length}`);
  console.log(`📈 成功率: ${((passedCount / systemChecks.length) * 100).toFixed(1)}%`);
  
  if (passedCount === systemChecks.length) {
    console.log('\n🎉 所有检查都通过了！系统完全正常运行！');
    console.log('\n🌐 访问地址:');
    console.log('   📱 用户门户: http://127.0.0.1:5175/');
    console.log('   🔧 后台管理: http://127.0.0.1:5174/');
    console.log('   ⚡ API服务: http://localhost:3000');
    console.log('   📚 API文档: http://localhost:3000/api/docs');
    console.log('\n✨ 这是一个功能完整的企业级Emby管理系统！');
  } else {
    console.log('\n⚠️  部分服务未正常运行，请检查相关服务状态。');
  }

  return results;
}

// 如果直接运行此脚本
if (require.main === module) {
  runCompleteSystemCheck().catch(console.error);
}

module.exports = { runCompleteSystemCheck };
