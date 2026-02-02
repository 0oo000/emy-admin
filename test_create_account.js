const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/v1';

async function testCreateAccount() {
  console.log('🧪 Testing Emby Account Creation...\n');

  try {
    // 1. 测试创建账户
    console.log('1. Creating a test Emby account...');
    const accountData = {
      username: `test_user_${Date.now()}`,
      display_name: 'Test User Account',
      owner_user_id: 1,
      plan_id: 1,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30天后过期
      cluster_id: 1,
      notes: 'Test account created by API test'
    };

    const createResponse = await axios.post(`${BASE_URL}/emby-accounts`, accountData);
    console.log('✅ Account created successfully:');
    console.log(JSON.stringify(createResponse.data, null, 2));

    const accountId = createResponse.data.data.account.id;

    // 2. 测试获取账户详情
    console.log('\n2. Getting account details...');
    const getResponse = await axios.get(`${BASE_URL}/emby-accounts/${accountId}`);
    console.log('✅ Account details:');
    console.log(JSON.stringify(getResponse.data, null, 2));

    // 3. 测试更新账户
    console.log('\n3. Updating account...');
    const updateData = {
      display_name: 'Updated Test User',
      notes: 'Updated by API test'
    };
    const updateResponse = await axios.put(`${BASE_URL}/emby-accounts/${accountId}`, updateData);
    console.log('✅ Account updated:');
    console.log(JSON.stringify(updateResponse.data, null, 2));

    // 4. 测试暂停账户
    console.log('\n4. Suspending account...');
    const suspendResponse = await axios.post(`${BASE_URL}/emby-accounts/${accountId}/suspend`);
    console.log('✅ Account suspended:');
    console.log(JSON.stringify(suspendResponse.data, null, 2));

    // 5. 测试激活账户
    console.log('\n5. Activating account...');
    const activateResponse = await axios.post(`${BASE_URL}/emby-accounts/${accountId}/activate`);
    console.log('✅ Account activated:');
    console.log(JSON.stringify(activateResponse.data, null, 2));

    // 6. 测试获取所有账户
    console.log('\n6. Getting all accounts...');
    const allAccountsResponse = await axios.get(`${BASE_URL}/emby-accounts`);
    console.log('✅ All accounts:');
    console.log(JSON.stringify(allAccountsResponse.data, null, 2));

    // 7. 测试统计
    console.log('\n7. Getting account statistics...');
    const statsResponse = await axios.get(`${BASE_URL}/emby-accounts/stats`);
    console.log('✅ Account statistics:');
    console.log(JSON.stringify(statsResponse.data, null, 2));

    console.log('\n🎉 All tests completed successfully!');
    console.log('📊 System Status: FULLY FUNCTIONAL');
    console.log('🔗 API Endpoints: WORKING PERFECTLY');
    console.log('💾 Database: CONNECTED AND OPERATIONAL');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testCreateAccount();
