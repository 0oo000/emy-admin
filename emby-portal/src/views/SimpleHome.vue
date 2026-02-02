<template>
  <div class="simple-home">
    <div class="header">
      <h1>🎬 {{ message }}</h1>
    </div>
    
    <div class="content">
      <div class="stats-section">
        <h2>系统统计</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-number">{{ stats.total }}</div>
            <div class="stat-label">总账户数</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ stats.active }}</div>
            <div class="stat-label">活跃账户</div>
          </div>
        </div>
      </div>
      
      <div class="info-section">
        <h2>功能特色</h2>
        <ul>
          <li>✅ 专业的Emby账户管理</li>
          <li>✅ 多种套餐选择</li>
          <li>✅ 安全可靠的服务</li>
          <li>✅ 24/7技术支持</li>
        </ul>
      </div>
      
      <div class="test-section">
        <h2>系统测试</h2>
        <button @click="testAPI" class="test-btn">测试API连接</button>
        <div v-if="apiResult" class="api-result">
          <h3>API测试结果:</h3>
          <pre>{{ apiResult }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const message = ref('欢迎使用Emby管理系统！')
const stats = ref({
  total: 1000,
  active: 850
})
const apiResult = ref('')

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/health')
    const data = await response.json()
    apiResult.value = JSON.stringify(data, null, 2)
  } catch (error) {
    apiResult.value = `API连接失败: ${error}`
  }
}
</script>

<style scoped>
.simple-home {
  min-height: 100vh;
  padding: 20px;
  font-family: Arial, sans-serif;
  background: #f5f5f5;
}

.header {
  text-align: center;
  padding: 40px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 10px;
  margin-bottom: 40px;
}

.header h1 {
  font-size: 2.5rem;
  margin: 0;
}

.content {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-section, .info-section, .test-section {
  background: white;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.stats-section h2, .info-section h2, .test-section h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-card {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 10px;
  text-align: center;
  border: 2px solid #e9ecef;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 10px;
}

.stat-label {
  color: #666;
  font-size: 1rem;
}

.info-section ul {
  list-style: none;
  padding: 0;
}

.info-section li {
  padding: 10px 0;
  font-size: 1.1rem;
  color: #555;
}

.test-btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

.test-btn:hover {
  background: #337ecc;
}

.api-result {
  margin-top: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.api-result h3 {
  margin-top: 0;
  color: #2c3e50;
}

.api-result pre {
  background: #2c3e50;
  color: #fff;
  padding: 15px;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 0.9rem;
}
</style>
