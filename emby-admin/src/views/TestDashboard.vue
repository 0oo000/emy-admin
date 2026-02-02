<template>
  <div class="test-dashboard">
    <h1>测试仪表盘</h1>
    <p>当前activeMenu: {{ activeMenu }}</p>
    
    <div class="menu-buttons">
      <button @click="setMenu('dashboard')" :class="{ active: activeMenu === 'dashboard' }">
        仪表盘
      </button>
      <button @click="setMenu('accounts')" :class="{ active: activeMenu === 'accounts' }">
        账户管理
      </button>
      <button @click="setMenu('other')" :class="{ active: activeMenu === 'other' }">
        其他功能
      </button>
    </div>

    <div class="content">
      <div v-if="activeMenu === 'dashboard'" class="dashboard-content">
        <h2>仪表盘内容</h2>
        <div class="stats">
          <div class="stat-card">
            <h3>总账户数</h3>
            <p>{{ stats.total }}</p>
          </div>
          <div class="stat-card">
            <h3>活跃账户</h3>
            <p>{{ stats.active }}</p>
          </div>
          <div class="stat-card">
            <h3>暂停账户</h3>
            <p>{{ stats.suspended }}</p>
          </div>
        </div>
        <button @click="testAPI" class="test-btn">测试API连接</button>
        <div v-if="apiResult" class="api-result">
          <h4>API测试结果:</h4>
          <pre>{{ apiResult }}</pre>
        </div>
      </div>

      <div v-else-if="activeMenu === 'accounts'" class="accounts-content">
        <h2>账户管理内容</h2>
        <button @click="fetchAccounts" class="test-btn">获取账户列表</button>
        <div v-if="accounts.length > 0" class="accounts-list">
          <h4>账户列表:</h4>
          <div v-for="account in accounts" :key="account.id" class="account-item">
            <span>{{ account.username }} - {{ account.email }}</span>
            <span class="status" :class="account.status">{{ account.status }}</span>
          </div>
        </div>
      </div>

      <div v-else class="other-content">
        <h2>功能开发中...</h2>
        <p>当前选择的菜单: {{ activeMenu }}</p>
        <button @click="setMenu('dashboard')" class="back-btn">返回仪表盘</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const activeMenu = ref('dashboard')
const stats = ref({
  total: 0,
  active: 0,
  suspended: 0
})
const accounts = ref([])
const apiResult = ref('')

const setMenu = (menu: string) => {
  console.log('Setting menu to:', menu)
  activeMenu.value = menu
}

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/health')
    const data = await response.json()
    apiResult.value = JSON.stringify(data, null, 2)
    
    // 获取统计数据
    const statsResponse = await fetch('http://localhost:3000/api/v1/emby-accounts/stats')
    if (statsResponse.ok) {
      const statsData = await statsResponse.json()
      if (statsData.success) {
        stats.value = statsData.data.stats
      }
    }
  } catch (error) {
    apiResult.value = `API连接失败: ${error}`
  }
}

const fetchAccounts = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts')
    const data = await response.json()
    if (data.success) {
      accounts.value = data.data.accounts || []
    }
  } catch (error) {
    console.error('获取账户失败:', error)
  }
}

onMounted(() => {
  console.log('TestDashboard mounted, activeMenu:', activeMenu.value)
  testAPI()
})
</script>

<style scoped>
.test-dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.menu-buttons {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}

.menu-buttons button {
  padding: 10px 20px;
  border: 2px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.menu-buttons button:hover {
  background: #f0f0f0;
}

.menu-buttons button.active {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.content {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f9f9f9;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  text-align: center;
}

.stat-card h3 {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.stat-card p {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.test-btn, .back-btn {
  padding: 10px 20px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin: 10px 0;
}

.test-btn:hover, .back-btn:hover {
  background: #337ecc;
}

.api-result {
  margin-top: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 5px;
  border-left: 4px solid #409eff;
}

.api-result pre {
  margin: 10px 0 0 0;
  white-space: pre-wrap;
  font-size: 12px;
}

.accounts-list {
  margin-top: 20px;
}

.account-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  margin: 5px 0;
  background: white;
  border-radius: 5px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.status.active {
  background: #67c23a;
  color: white;
}

.status.suspended {
  background: #f56c6c;
  color: white;
}

.status.expired {
  background: #909399;
  color: white;
}

.other-content {
  text-align: center;
  padding: 40px;
}

.other-content h2 {
  color: #666;
  margin-bottom: 20px;
}
</style>
