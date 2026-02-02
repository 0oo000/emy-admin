const axios = require('axios');

const API_BASE = 'http://localhost:3000/api/v1';

async function testCustomerServiceAPIs() {
  console.log('🧪 开始测试客服系统API...\n');
  console.log('='.repeat(60));

  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  // 测试1: 获取启用的客服配置
  try {
    console.log('\n📝 测试 1: 获取启用的客服配置');
    const response = await axios.get(`${API_BASE}/customer-service/active`);
    
    if (response.data.success && Array.isArray(response.data.data)) {
      console.log('✅ 成功获取客服配置');
      console.log(`   配置数量: ${response.data.data.length}`);
      response.data.data.forEach(service => {
        console.log(`   - ${service.name} (${service.type}): ${service.label}`);
      });
      results.passed++;
      results.tests.push({ name: '获取启用的客服配置', status: 'PASS' });
    } else {
      throw new Error('响应格式不正确');
    }
  } catch (error) {
    console.log('❌ 失败:', error.message);
    results.failed++;
    results.tests.push({ name: '获取启用的客服配置', status: 'FAIL', error: error.message });
  }

  // 测试2: 发送客服消息
  try {
    console.log('\n📝 测试 2: 发送客服消息');
    const messageData = {
      name: '测试用户',
      contact: 'test@example.com',
      message: '这是一条测试消息，请问如何购买套餐？'
    };

    const response = await axios.post(`${API_BASE}/customer-service/message`, messageData);
    
    if (response.data.success && response.data.data.message_id) {
      console.log('✅ 消息发送成功');
      console.log(`   消息ID: ${response.data.data.message_id}`);
      console.log(`   会话ID: ${response.data.data.session_id}`);
      console.log(`   提示: ${response.data.data.message}`);
      
      // 保存会话ID用于后续测试
      global.testSessionId = response.data.data.session_id;
      
      results.passed++;
      results.tests.push({ name: '发送客服消息', status: 'PASS' });
    } else {
      throw new Error('响应格式不正确');
    }
  } catch (error) {
    console.log('❌ 失败:', error.message);
    results.failed++;
    results.tests.push({ name: '发送客服消息', status: 'FAIL', error: error.message });
  }

  // 测试3: 获取会话历史
  if (global.testSessionId) {
    try {
      console.log('\n📝 测试 3: 获取会话历史');
      const response = await axios.get(`${API_BASE}/customer-service/session/${global.testSessionId}`);
      
      if (response.data.success && Array.isArray(response.data.data)) {
        console.log('✅ 成功获取会话历史');
        console.log(`   消息数量: ${response.data.data.length}`);
        response.data.data.forEach((msg, index) => {
          console.log(`   ${index + 1}. [${msg.status}] ${msg.name}: ${msg.message.substring(0, 50)}...`);
        });
        results.passed++;
        results.tests.push({ name: '获取会话历史', status: 'PASS' });
      } else {
        throw new Error('响应格式不正确');
      }
    } catch (error) {
      console.log('❌ 失败:', error.message);
      results.failed++;
      results.tests.push({ name: '获取会话历史', status: 'FAIL', error: error.message });
    }
  }

  // 测试4: 获取客服统计
  try {
    console.log('\n📝 测试 4: 获取客服统计');
    const response = await axios.get(`${API_BASE}/customer-service/statistics?days=7`);
    
    if (response.data.success && response.data.data) {
      console.log('✅ 成功获取统计数据');
      console.log(`   总消息数: ${response.data.data.total}`);
      console.log(`   统计周期: ${response.data.data.period_days} 天`);
      console.log(`   平均响应时间: ${response.data.data.avg_response_time_minutes} 分钟`);
      if (response.data.data.by_status && response.data.data.by_status.length > 0) {
        console.log('   按状态统计:');
        response.data.data.by_status.forEach(stat => {
          console.log(`     - ${stat.status}: ${stat.count}`);
        });
      }
      results.passed++;
      results.tests.push({ name: '获取客服统计', status: 'PASS' });
    } else {
      throw new Error('响应格式不正确');
    }
  } catch (error) {
    console.log('❌ 失败:', error.message);
    results.failed++;
    results.tests.push({ name: '获取客服统计', status: 'FAIL', error: error.message });
  }

  // 测试5: 管理端 - 获取所有客服配置
  try {
    console.log('\n📝 测试 5: 管理端 - 获取所有客服配置');
    const response = await axios.get(`${API_BASE}/admin/customer-service`);
    
    if (response.data.success && Array.isArray(response.data.data)) {
      console.log('✅ 成功获取所有配置');
      console.log(`   配置数量: ${response.data.data.length}`);
      response.data.data.forEach(service => {
        console.log(`   - ${service.name} (${service.type}): ${service.is_enabled ? '启用' : '禁用'} [顺序: ${service.display_order}]`);
      });
      results.passed++;
      results.tests.push({ name: '管理端 - 获取所有配置', status: 'PASS' });
    } else {
      throw new Error('响应格式不正确');
    }
  } catch (error) {
    console.log('❌ 失败:', error.message);
    results.failed++;
    results.tests.push({ name: '管理端 - 获取所有配置', status: 'FAIL', error: error.message });
  }

  // 测试6: 管理端 - 创建新客服配置
  try {
    console.log('\n📝 测试 6: 管理端 - 创建新客服配置');
    const newConfig = {
      name: '微信客服',
      type: 'wechat',
      icon: '💬',
      label: '微信咨询',
      value: 'wechat_id_12345',
      description: '添加微信客服',
      is_enabled: true,
      display_order: 2
    };

    const response = await axios.post(`${API_BASE}/admin/customer-service`, newConfig);
    
    if (response.data.success && response.data.data) {
      console.log('✅ 成功创建配置');
      console.log(`   配置ID: ${response.data.data.id}`);
      console.log(`   名称: ${response.data.data.name}`);
      
      // 保存ID用于后续测试
      global.testConfigId = response.data.data.id;
      
      results.passed++;
      results.tests.push({ name: '管理端 - 创建配置', status: 'PASS' });
    } else {
      throw new Error('响应格式不正确');
    }
  } catch (error) {
    console.log('❌ 失败:', error.message);
    results.failed++;
    results.tests.push({ name: '管理端 - 创建配置', status: 'FAIL', error: error.message });
  }

  // 测试7: 管理端 - 更新客服配置
  if (global.testConfigId) {
    try {
      console.log('\n📝 测试 7: 管理端 - 更新客服配置');
      const updateData = {
        is_enabled: false,
        description: '暂时禁用微信客服'
      };

      const response = await axios.put(`${API_BASE}/admin/customer-service/${global.testConfigId}`, updateData);
      
      if (response.data.success && response.data.data) {
        console.log('✅ 成功更新配置');
        console.log(`   状态: ${response.data.data.is_enabled ? '启用' : '禁用'}`);
        console.log(`   描述: ${response.data.data.description}`);
        results.passed++;
        results.tests.push({ name: '管理端 - 更新配置', status: 'PASS' });
      } else {
        throw new Error('响应格式不正确');
      }
    } catch (error) {
      console.log('❌ 失败:', error.message);
      results.failed++;
      results.tests.push({ name: '管理端 - 更新配置', status: 'FAIL', error: error.message });
    }
  }

  // 测试8: 管理端 - 删除客服配置
  if (global.testConfigId) {
    try {
      console.log('\n📝 测试 8: 管理端 - 删除客服配置');
      const response = await axios.delete(`${API_BASE}/admin/customer-service/${global.testConfigId}`);
      
      if (response.data.success) {
        console.log('✅ 成功删除配置');
        results.passed++;
        results.tests.push({ name: '管理端 - 删除配置', status: 'PASS' });
      } else {
        throw new Error('响应格式不正确');
      }
    } catch (error) {
      console.log('❌ 失败:', error.message);
      results.failed++;
      results.tests.push({ name: '管理端 - 删除配置', status: 'FAIL', error: error.message });
    }
  }

  // 打印测试总结
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 测试总结\n');
  console.log(`总测试数: ${results.passed + results.failed}`);
  console.log(`✅ 通过: ${results.passed}`);
  console.log(`❌ 失败: ${results.failed}`);
  console.log(`通过率: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);

  console.log('\n详细结果:');
  results.tests.forEach((test, index) => {
    const icon = test.status === 'PASS' ? '✅' : '❌';
    console.log(`${index + 1}. ${icon} ${test.name}`);
    if (test.error) {
      console.log(`   错误: ${test.error}`);
    }
  });

  console.log('\n' + '='.repeat(60));

  if (results.failed === 0) {
    console.log('\n🎉 所有测试通过！客服系统API运行正常！\n');
  } else {
    console.log('\n⚠️  部分测试失败，请检查错误信息\n');
  }
}

// 运行测试
testCustomerServiceAPIs().catch(error => {
  console.error('\n💥 测试执行出错:', error.message);
  process.exit(1);
});

