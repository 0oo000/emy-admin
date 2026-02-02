<template>
  <div class="test-container">
    <h1>测试页面</h1>
    <p>如果你能看到这个页面，说明Vue应用正常工作！</p>
    
    <el-button type="primary" @click="testClick">测试按钮</el-button>
    
    <div class="stats" v-if="stats">
      <h2>系统统计</h2>
      <p>总账户数: {{ stats.total }}</p>
      <p>活跃账户: {{ stats.active }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const stats = ref<any>(null)

const testClick = () => {
  ElMessage.success('按钮点击成功！')
}

const fetchStats = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts/stats')
    const data = await response.json()
    if (data.success) {
      stats.value = data.data.stats
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    stats.value = {
      total: 1000,
      active: 850
    }
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.test-container {
  padding: 40px;
  text-align: center;
}

.stats {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}
</style>
