<template>
  <div class="modern-dashboard">
    <!-- 顶部欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <h1 class="welcome-title">
          <span class="gradient-text">Emby 管理中心</span>
        </h1>
        <p class="welcome-subtitle">现代化影视内容管理平台</p>
      </div>
      <div class="welcome-stats">
        <div class="stat-item">
          <div class="stat-icon">
            <el-icon><VideoPlay /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.totalMovies }}</div>
            <div class="stat-label">电影</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">
            <el-icon><Monitor /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.totalShows }}</div>
            <div class="stat-label">剧集</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.activeUsers }}</div>
            <div class="stat-label">活跃用户</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 快速操作卡片 -->
    <div class="quick-actions">
      <h2 class="section-title">快速操作</h2>
      <div class="action-grid">
        <div class="action-card" @click="navigateTo('/users')">
          <div class="action-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="action-content">
            <h3>用户管理</h3>
            <p>管理用户账户和权限</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div class="action-card" @click="navigateTo('/emby-accounts')">
          <div class="action-icon">
            <el-icon><VideoPlay /></el-icon>
          </div>
          <div class="action-content">
            <h3>Emby账户</h3>
            <p>管理Emby服务器账户</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div class="action-card" @click="navigateTo('/orders')">
          <div class="action-icon">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="action-content">
            <h3>订单管理</h3>
            <p>查看和处理订单</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div class="action-card" @click="navigateTo('/clusters')">
          <div class="action-icon">
            <el-icon><Monitor /></el-icon>
          </div>
          <div class="action-content">
            <h3>集群管理</h3>
            <p>管理Emby服务器集群</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div class="action-card" @click="navigateTo('/reports')">
          <div class="action-icon">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="action-content">
            <h3>数据报表</h3>
            <p>查看统计和分析</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div class="action-card" @click="navigateTo('/settings')">
          <div class="action-icon">
            <el-icon><Setting /></el-icon>
          </div>
          <div class="action-content">
            <h3>系统设置</h3>
            <p>配置系统参数</p>
          </div>
          <div class="action-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="recent-activity">
      <h2 class="section-title">最近活动</h2>
      <div class="activity-list">
        <div class="activity-item" v-for="activity in recentActivities" :key="activity.id">
          <div class="activity-icon">
            <el-icon><component :is="activity.icon" /></el-icon>
          </div>
          <div class="activity-content">
            <div class="activity-title">{{ activity.title }}</div>
            <div class="activity-time">{{ activity.time }}</div>
          </div>
          <div class="activity-status" :class="activity.status">
            {{ activity.statusText }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  VideoPlay, 
  Monitor, 
  User, 
  ArrowRight, 
  ShoppingCart, 
  DataAnalysis, 
  Setting,
  Check,
  Warning,
  Clock
} from '@element-plus/icons-vue'

const router = useRouter()

// 统计数据
const stats = ref({
  totalMovies: 1248,
  totalShows: 356,
  activeUsers: 89
})

// 最近活动
const recentActivities = ref([
  {
    id: 1,
    title: '新用户注册',
    time: '2分钟前',
    icon: 'User',
    status: 'success',
    statusText: '成功'
  },
  {
    id: 2,
    title: 'Emby账户创建',
    time: '5分钟前',
    icon: 'VideoPlay',
    status: 'success',
    statusText: '完成'
  },
  {
    id: 3,
    title: '订单支付',
    time: '10分钟前',
    icon: 'ShoppingCart',
    status: 'warning',
    statusText: '待处理'
  },
  {
    id: 4,
    title: '集群健康检查',
    time: '15分钟前',
    icon: 'Monitor',
    status: 'success',
    statusText: '正常'
  }
])

// 导航函数
const navigateTo = (path: string) => {
  router.push(path)
}

onMounted(() => {
  // 可以在这里加载实际数据
})
</script>

<style scoped>
.modern-dashboard {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 欢迎区域 */
.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding: 32px;
  background: var(--card-bg);
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-color);
  backdrop-filter: blur(10px);
}

.welcome-content h1 {
  margin: 0 0 8px 0;
  font-size: 2.5rem;
  font-weight: 700;
}

.gradient-text {
  background: var(--brand-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.welcome-subtitle {
  color: var(--text-secondary);
  font-size: 1.1rem;
  margin: 0;
}

.welcome-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.stat-label {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

/* 快速操作 */
.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 24px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.action-card {
  display: flex;
  align-items: center;
  padding: 24px;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-heavy);
  border-color: rgba(255, 255, 255, 0.2);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--brand-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  margin-right: 16px;
}

.action-content {
  flex: 1;
}

.action-content h3 {
  margin: 0 0 4px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.action-content p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.action-arrow {
  color: var(--text-muted);
  font-size: 20px;
  transition: all 0.3s ease;
}

.action-card:hover .action-arrow {
  color: var(--text-primary);
  transform: translateX(4px);
}

/* 最近活动 */
.activity-list {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(10px);
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  background: var(--brand-success);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
  margin-right: 16px;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.activity-time {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.activity-status {
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  font-weight: 500;
}

.activity-status.success {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.activity-status.warning {
  background: rgba(255, 152, 0, 0.2);
  color: #ff9800;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .welcome-section {
    flex-direction: column;
    text-align: center;
    gap: 24px;
  }
  
  .welcome-stats {
    justify-content: center;
  }
  
  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>
