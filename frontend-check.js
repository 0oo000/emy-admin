const http = require('http');

// 前端页面检查配置
const frontendChecks = [
  {
    name: '主页 (SimpleHome)',
    url: 'http://127.0.0.1:5173/',
    expected: 200
  },
  {
    name: '基础测试页面',
    url: 'http://127.0.0.1:5173/basic',
    expected: 200
  },
  {
    name: '测试页面',
    url: 'http://127.0.0.1:5173/test',
    expected: 200
  },
  {
    name: '复杂主页',
    url: 'http://127.0.0.1:5173/complex',
    expected: 200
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

    request.setTimeout(5000, () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

// 执行前端检查
async function runFrontendCheck() {
  console.log('🔍 开始前端页面检查...\n');
  
  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  for (const check of frontendChecks) {
    try {
      console.log(`⏳ 检查: ${check.name}`);
      const response = await makeRequest(check.url);
      
      if (response.statusCode === check.expected) {
        console.log(`✅ ${check.name} - 状态码: ${response.statusCode} ✓`);
        
        // 检查HTML内容
        if (response.data.includes('<!DOCTYPE html>')) {
          console.log(`   📄 HTML文档结构正常`);
        }
        if (response.data.includes('vue')) {
          console.log(`   🔧 Vue应用已加载`);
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
  console.log('📋 前端页面检查总结');
  console.log('=' .repeat(60));
  console.log(`✅ 通过: ${passedCount}/${frontendChecks.length}`);
  console.log(`❌ 失败: ${failedCount}/${frontendChecks.length}`);
  console.log(`📊 成功率: ${((passedCount / frontendChecks.length) * 100).toFixed(1)}%`);
  
  if (passedCount === frontendChecks.length) {
    console.log('\n🎉 所有前端页面都正常加载！');
  } else {
    console.log('\n⚠️  部分页面加载失败，请检查浏览器控制台错误。');
  }

  // 显示调试建议
  console.log('\n🔧 调试建议:');
  console.log('1. 打开浏览器开发者工具 (F12)');
  console.log('2. 查看Console标签页的错误信息');
  console.log('3. 查看Network标签页的网络请求');
  console.log('4. 确保Vue DevTools已安装');

  return results;
}

// 如果直接运行此脚本
if (require.main === module) {
  runFrontendCheck().catch(console.error);
}

module.exports = { runFrontendCheck };
