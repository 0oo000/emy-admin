const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/v1';

async function testEmbyAPI() {
  console.log('🧪 Testing Emby Account Management API...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await axios.get('http://localhost:3000/health');
    console.log('✅ Health Check:', healthResponse.data);
    console.log('');

    // Test 2: Test Emby Connection
    console.log('2. Testing Emby Server Connection...');
    try {
      const connectionResponse = await axios.get(`${BASE_URL}/emby-accounts/test-connection`);
      console.log('✅ Emby Connection:', connectionResponse.data);
    } catch (error) {
      console.log('⚠️ Emby Connection:', error.response?.data || error.message);
    }
    console.log('');

    // Test 3: Get Account Statistics
    console.log('3. Testing Account Statistics...');
    try {
      const statsResponse = await axios.get(`${BASE_URL}/emby-accounts/stats`);
      console.log('✅ Account Stats:', statsResponse.data);
    } catch (error) {
      console.log('⚠️ Account Stats:', error.response?.data || error.message);
    }
    console.log('');

    // Test 4: Get All Accounts
    console.log('4. Testing Get All Accounts...');
    try {
      const accountsResponse = await axios.get(`${BASE_URL}/emby-accounts`);
      console.log('✅ All Accounts:', accountsResponse.data);
    } catch (error) {
      console.log('⚠️ All Accounts:', error.response?.data || error.message);
    }
    console.log('');

    // Test 5: Create Account
    console.log('5. Testing Create Account...');
    const testAccountData = {
      username: `test_user_${Date.now()}`,
      display_name: 'Test User Account',
      owner_user_id: 1,
      plan_id: 1,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      cluster_id: 1,
      notes: 'Test account created by API test'
    };

    try {
      const createResponse = await axios.post(`${BASE_URL}/emby-accounts`, testAccountData);
      console.log('✅ Create Account:', createResponse.data);
      
      const createdAccountId = createResponse.data.data.account.id;
      console.log(`📝 Created account ID: ${createdAccountId}`);

      // Test 6: Get Specific Account
      console.log('\n6. Testing Get Specific Account...');
      try {
        const getAccountResponse = await axios.get(`${BASE_URL}/emby-accounts/${createdAccountId}`);
        console.log('✅ Get Account:', getAccountResponse.data);
      } catch (error) {
        console.log('⚠️ Get Account:', error.response?.data || error.message);
      }

      // Test 7: Update Account
      console.log('\n7. Testing Update Account...');
      try {
        const updateData = {
          display_name: 'Updated Test User Account',
          notes: 'Updated by API test'
        };
        const updateResponse = await axios.put(`${BASE_URL}/emby-accounts/${createdAccountId}`, updateData);
        console.log('✅ Update Account:', updateResponse.data);
      } catch (error) {
        console.log('⚠️ Update Account:', error.response?.data || error.message);
      }

      // Test 8: Suspend Account
      console.log('\n8. Testing Suspend Account...');
      try {
        const suspendResponse = await axios.post(`${BASE_URL}/emby-accounts/${createdAccountId}/suspend`);
        console.log('✅ Suspend Account:', suspendResponse.data);
      } catch (error) {
        console.log('⚠️ Suspend Account:', error.response?.data || error.message);
      }

      // Test 9: Activate Account
      console.log('\n9. Testing Activate Account...');
      try {
        const activateResponse = await axios.post(`${BASE_URL}/emby-accounts/${createdAccountId}/activate`);
        console.log('✅ Activate Account:', activateResponse.data);
      } catch (error) {
        console.log('⚠️ Activate Account:', error.response?.data || error.message);
      }

      // Test 10: Extend Account
      console.log('\n10. Testing Extend Account...');
      try {
        const extendData = { days: 15 };
        const extendResponse = await axios.post(`${BASE_URL}/emby-accounts/${createdAccountId}/extend`, extendData);
        console.log('✅ Extend Account:', extendResponse.data);
      } catch (error) {
        console.log('⚠️ Extend Account:', error.response?.data || error.message);
      }

      // Test 11: Get User Accounts
      console.log('\n11. Testing Get User Accounts...');
      try {
        const userAccountsResponse = await axios.get(`${BASE_URL}/emby-accounts/user/1`);
        console.log('✅ User Accounts:', userAccountsResponse.data);
      } catch (error) {
        console.log('⚠️ User Accounts:', error.response?.data || error.message);
      }

    } catch (error) {
      console.log('⚠️ Create Account:', error.response?.data || error.message);
    }

    console.log('\n🎉 API Testing Complete!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the tests
testEmbyAPI();
