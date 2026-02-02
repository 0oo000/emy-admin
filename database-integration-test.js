const fetch = require('node-fetch');

console.log('🚀 开始数据库集成测试...\n');

const checkEndpoint = async (url, method = 'GET', body = null, description = '') => {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url, options);
    const status = response.status;
    const statusText = response.statusText;
    
    if (status >= 200 && status < 300) {
      console.log(`✅ ${description}: ${status} ${statusText}`);
      return { success: true, data: await response.json() };
    } else if (status === 401) {
      console.log(`⚠️ ${description}: ${status} ${statusText} (需要认证)`);
      return { success: true, data: null };
    } else {
      console.log(`❌ ${description}: ${status} ${statusText}`);
      return { success: false, data: null };
    }
  } catch (error) {
    console.log(`❌ ${description}: 连接失败 - ${error.message}`);
    return { success: false, data: null };
  }
};

// 测试套餐管理API的完整CRUD操作
const testPlansAPI = async () => {
  console.log('🧪 测试套餐管理API的数据库集成...\n');
  
  let testPlanId = null;
  
  try {
    // 1. 获取初始套餐列表
    console.log('1️⃣ 获取初始套餐列表...');
    const initialPlans = await checkEndpoint('http://localhost:3000/api/v1/plans', 'GET', null, '获取套餐列表');
    if (!initialPlans.success) return false;
    
    const initialCount = initialPlans.data.data.plans.length;
    console.log(`   📊 当前套餐数量: ${initialCount}\n`);
    
    // 2. 创建测试套餐
    console.log('2️⃣ 创建测试套餐...');
    const createResult = await checkEndpoint('http://localhost:3000/api/v1/plans', 'POST', {
      name: '数据库测试套餐',
      description: '用于测试数据库集成的套餐',
      price: 77.7,
      duration_days: 45,
      max_devices: 4,
      features: ['4个设备', '超高清播放', '无广告', '离线下载'],
      status: 'active'
    }, '创建测试套餐');
    
    if (!createResult.success) return false;
    testPlanId = createResult.data.data.plan.id;
    console.log(`   🆔 创建的套餐ID: ${testPlanId}\n`);
    
    // 3. 验证套餐已创建（数据库持久化）
    console.log('3️⃣ 验证套餐已保存到数据库...');
    const verifyCreate = await checkEndpoint('http://localhost:3000/api/v1/plans', 'GET', null, '重新获取套餐列表');
    if (!verifyCreate.success) return false;
    
    const newCount = verifyCreate.data.data.plans.length;
    const createdPlan = verifyCreate.data.data.plans.find(p => p.id === testPlanId);
    
    if (newCount === initialCount + 1 && createdPlan) {
      console.log(`   ✅ 套餐已成功保存到数据库 (${initialCount} → ${newCount})`);
      console.log(`   📝 套餐信息: ${createdPlan.name} - ¥${createdPlan.price}\n`);
    } else {
      console.log(`   ❌ 套餐未正确保存到数据库\n`);
      return false;
    }
    
    // 4. 更新套餐价格
    console.log('4️⃣ 更新套餐价格...');
    const updateResult = await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}`, 'PUT', {
      price: 88.8,
      description: '价格已更新的测试套餐'
    }, '更新套餐信息');
    
    if (!updateResult.success) return false;
    
    // 5. 验证更新已保存
    console.log('5️⃣ 验证更新已保存到数据库...');
    const verifyUpdate = await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}`, 'GET', null, '获取更新后的套餐');
    if (!verifyUpdate.success) return false;
    
    const updatedPlan = verifyUpdate.data.data.plan;
    if (parseFloat(updatedPlan.price) === 88.8) {
      console.log(`   ✅ 价格更新已保存: ¥77.7 → ¥${updatedPlan.price}\n`);
    } else {
      console.log(`   ❌ 价格更新未保存到数据库\n`);
      return false;
    }
    
    // 6. 切换套餐状态
    console.log('6️⃣ 切换套餐状态...');
    const toggleResult = await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}/toggle-status`, 'PUT', null, '切换套餐状态');
    if (!toggleResult.success) return false;
    
    // 7. 验证状态切换已保存
    console.log('7️⃣ 验证状态切换已保存...');
    const verifyToggle = await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}`, 'GET', null, '获取状态切换后的套餐');
    if (!verifyToggle.success) return false;
    
    const toggledPlan = verifyToggle.data.data.plan;
    if (toggledPlan.status === 'inactive') {
      console.log(`   ✅ 状态切换已保存: active → ${toggledPlan.status}\n`);
    } else {
      console.log(`   ❌ 状态切换未保存到数据库\n`);
      return false;
    }
    
    // 8. 删除测试套餐
    console.log('8️⃣ 删除测试套餐...');
    const deleteResult = await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}`, 'DELETE', null, '删除测试套餐');
    if (!deleteResult.success) return false;
    
    // 9. 验证删除已生效
    console.log('9️⃣ 验证删除已生效...');
    const verifyDelete = await checkEndpoint('http://localhost:3000/api/v1/plans', 'GET', null, '获取删除后的套餐列表');
    if (!verifyDelete.success) return false;
    
    const finalCount = verifyDelete.data.data.plans.length;
    const deletedPlan = verifyDelete.data.data.plans.find(p => p.id === testPlanId);
    
    if (finalCount === initialCount && !deletedPlan) {
      console.log(`   ✅ 套餐已从数据库删除 (${newCount} → ${finalCount})\n`);
    } else {
      console.log(`   ❌ 套餐未从数据库删除\n`);
      return false;
    }
    
    return true;
    
  } catch (error) {
    console.log(`❌ 测试过程中发生错误: ${error.message}\n`);
    
    // 清理：如果测试失败，尝试删除测试套餐
    if (testPlanId) {
      console.log('🧹 清理测试数据...');
      await checkEndpoint(`http://localhost:3000/api/v1/plans/${testPlanId}`, 'DELETE', null, '清理测试套餐');
    }
    
    return false;
  }
};

// 主测试函数
const runDatabaseIntegrationTest = async () => {
  console.log('🔍 数据库集成测试开始...\n');
  
  // 检查后端服务是否运行
  const healthCheck = await checkEndpoint('http://localhost:3000/api/v1/health', 'GET', null, '后端服务健康检查');
  if (!healthCheck.success) {
    console.log('\n❌ 后端服务未运行，无法进行数据库测试');
    return;
  }
  
  // 运行套餐API测试
  const plansTestResult = await testPlansAPI();
  
  console.log('\n📋 数据库集成测试结果:');
  console.log('================================');
  
  if (plansTestResult) {
    console.log('✅ 套餐管理API数据库集成: 通过');
    console.log('   - 创建套餐 ✅');
    console.log('   - 读取套餐 ✅');
    console.log('   - 更新套餐 ✅');
    console.log('   - 删除套餐 ✅');
    console.log('   - 数据持久化 ✅');
  } else {
    console.log('❌ 套餐管理API数据库集成: 失败');
  }
  
  console.log('\n🎯 结论:');
  if (plansTestResult) {
    console.log('✅ 数据库集成测试完全通过！');
    console.log('✅ 所有套餐管理操作都正确保存到数据库！');
    console.log('✅ 前端修改的数据会真正持久化！');
  } else {
    console.log('❌ 数据库集成测试失败！');
    console.log('❌ 需要检查数据库连接和API实现！');
  }
};

// 运行测试
runDatabaseIntegrationTest().catch(console.error);
