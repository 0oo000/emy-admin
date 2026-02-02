<template>
  <div class="fullscreen-home">
    <!-- 客服组件 -->
    <CustomerService />

    <!-- 顶部导航栏 -->
    <header class="navbar">
      <div class="nav-container">
        <div class="logo">
          <span class="logo-icon">🎬</span>
          <span class="logo-text">Emby管理系统</span>
        </div>
        <nav class="nav-menu">
          <a href="#home" class="nav-link">首页</a>
          <a href="#plans" class="nav-link">套餐</a>
          <a href="#features" class="nav-link">功能</a>
          <a href="#contact" class="nav-link">联系</a>
        </nav>
        <div class="nav-buttons">
          <button class="btn btn-outline" @click="goToLogin">登录</button>
          <button class="btn btn-primary" @click="goToRegister">注册</button>
        </div>
      </div>
    </header>

    <!-- 英雄区域 -->
    <section class="hero">
      <div class="hero-container">
        <div class="hero-content">
          <h1 class="hero-title">专业的Emby账户管理服务</h1>
          <p class="hero-subtitle">提供稳定、高质量的Emby媒体服务器账户，享受无限制的影音娱乐体验</p>
          
          <div class="hero-stats">
            <div class="stat-item">
              <div class="stat-number">{{ stats.total }}</div>
              <div class="stat-label">总账户数</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.active }}</div>
              <div class="stat-label">活跃账户</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">99.9%</div>
              <div class="stat-label">服务可用性</div>
            </div>
          </div>
          
          <div class="hero-actions">
            <button class="btn btn-large btn-primary" @click="scrollToPlans">立即开始</button>
            <button class="btn btn-large btn-outline" @click="testAPI">测试连接</button>
          </div>
        </div>
        
        <div class="hero-image">
          <div class="hero-graphic">
            <div class="graphic-circle"></div>
            <div class="graphic-dots"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 套餐选择 -->
    <section id="plans" class="plans">
      <div class="container">
        <div class="section-header">
          <h2>选择适合您的套餐</h2>
          <p>灵活的价格方案，满足不同用户需求</p>
        </div>
        
        <div class="plans-grid">
          <div v-for="plan in plans" :key="plan.id" class="plan-card" :class="{ 'plan-popular': plan.popular }">
            <div v-if="plan.popular" class="plan-badge">推荐</div>
            <div class="plan-header">
              <h3>{{ plan.name }}</h3>
              <div class="plan-price">
                <span class="price-currency">¥</span>
                <span class="price-amount">{{ plan.price }}</span>
                <span class="price-period">/{{ plan.duration_months }}个月</span>
              </div>
            </div>
            <div class="plan-features">
              <div class="feature" v-for="feature in plan.features" :key="feature">
                <span class="feature-icon">✓</span>
                <span class="feature-text">{{ feature }}</span>
              </div>
            </div>
            <button class="btn btn-plan btn-primary" @click="selectPlan(plan)">
              选择套餐
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 功能特色 -->
    <section class="features">
      <div class="container">
        <div class="section-header">
          <h2>为什么选择我们</h2>
          <p>专业的服务，可靠的保障</p>
        </div>
        
        <div class="features-grid">
          <div v-for="feature in features" :key="feature.id" class="feature-card">
            <div class="feature-icon">{{ feature.icon }}</div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- API状态显示 -->
    <section class="api-status" v-if="apiResult">
      <div class="container">
        <div class="api-card">
          <h3>🔗 API连接测试结果</h3>
          <div class="api-result">
            <pre>{{ apiResult }}</pre>
          </div>
          <button class="btn btn-small btn-outline" @click="apiResult = ''">关闭</button>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <div class="footer-logo">
              <span class="logo-icon">🎬</span>
              <span class="logo-text">Emby管理系统</span>
            </div>
            <p>专业的Emby账户管理服务平台</p>
          </div>
          <div class="footer-section">
            <h4>服务</h4>
            <ul>
              <li><a href="#plans">套餐选择</a></li>
              <li><a href="#features">功能特色</a></li>
              <li><a href="#">技术支持</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>联系我们</h4>
            <ul>
              <li>📧 support@emby.com</li>
              <li>📱 400-123-4567</li>
              <li>🕒 7x24小时服务</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2025 Emby管理系统. 保留所有权利.</p>
        </div>
      </div>
    </footer>

    <!-- 消息提示 -->
    <div v-if="message" class="message" :class="messageType">
      {{ message }}
      <button class="message-close" @click="message = ''">&times;</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CustomerService from '../components/CustomerService.vue'

// 响应式数据
const stats = ref({
  total: 1000,
  active: 850,
  suspended: 100,
  expired: 50
})

const plans = ref([
  {
    id: 1,
    name: '基础套餐',
    price: 29,
    duration_months: 1,
    popular: false,
    features: [
      '2个设备同时观看',
      '1080P高清画质',
      '基础技术支持',
      '7天免费试用'
    ]
  },
  {
    id: 2,
    name: '标准套餐',
    price: 79,
    duration_months: 3,
    popular: true,
    features: [
      '4个设备同时观看',
      '4K超高清画质',
      '优先技术支持',
      '无限制观看时长',
      '离线下载功能'
    ]
  },
  {
    id: 3,
    name: '高级套餐',
    price: 149,
    duration_months: 6,
    popular: false,
    features: [
      '8个设备同时观看',
      '4K HDR画质',
      '专属客服支持',
      '无限制观看时长',
      '离线下载功能',
      '家庭共享功能'
    ]
  }
])

const features = ref([
  {
    id: 1,
    icon: '🛡️',
    title: '安全可靠',
    description: '采用企业级安全措施，保障您的账户安全和隐私数据'
  },
  {
    id: 2,
    icon: '⚡',
    title: '高速稳定',
    description: '优质服务器资源，确保流畅的观影体验，99.9%可用性'
  },
  {
    id: 3,
    icon: '🎯',
    title: '专业服务',
    description: '7x24小时专业客服支持，随时为您解决使用问题'
  },
  {
    id: 4,
    icon: '💰',
    title: '价格实惠',
    description: '合理的价格策略，让您享受高性价比的优质服务'
  }
])

const apiResult = ref('')
const message = ref('')
const messageType = ref('success')

// 方法
const showMessage = (text: string, type: string = 'success') => {
  message.value = text
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

const scrollToPlans = () => {
  const element = document.getElementById('plans')
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

const selectPlan = (plan: any) => {
  showMessage(`您选择了${plan.name}，价格：¥${plan.price}/${plan.duration_months}个月`, 'success')
}

const testAPI = async () => {
  try {
    showMessage('正在测试API连接...', 'info')
    const response = await fetch('http://localhost:3000/api/v1/health')
    const data = await response.json()
    apiResult.value = JSON.stringify(data, null, 2)
    showMessage('API连接测试成功！', 'success')
  } catch (error) {
    apiResult.value = `API连接失败: ${error}`
    showMessage('API连接测试失败，请检查后端服务', 'error')
  }
}

const fetchRealData = async () => {
  try {
    showMessage('正在加载套餐数据...', 'info')

    // 获取真实统计数据
    const statsResponse = await fetch('http://localhost:3000/api/v1/emby-accounts/stats')
    if (statsResponse.ok) {
      const statsData = await statsResponse.json()
      const realStats = statsData.data?.stats || {}
      stats.value = {
        total: realStats.total || 0,
        active: realStats.active || 0,
        suspended: realStats.suspended || 0,
        expired: realStats.expired || 0
      }
    }

    // 获取真实套餐数据
    const plansResponse = await fetch(`http://localhost:3000/api/v1/plans?t=${Date.now()}`)
    if (plansResponse.ok) {
      const plansData = await plansResponse.json()
      console.log('套餐数据:', plansData)
      const realPlans = plansData.data?.plans || []
      if (realPlans.length > 0) {
        // 合并API数据和本地特性数据
        plans.value = realPlans.map((plan: any, index: number) => {
          // 根据套餐名称匹配特性
          let features = []
          let popular = false

          if (plan.name.includes('月度') || plan.name.includes('基础')) {
            features = [
              '2个设备同时观看',
              '1080P高清画质',
              '基础技术支持',
              '7天免费试用'
            ]
          } else if (plan.name.includes('季度') || plan.name.includes('标准')) {
            features = [
              '4个设备同时观看',
              '4K超高清画质',
              '优先技术支持',
              '无限制观看时长',
              '离线下载功能'
            ]
            popular = true // 季度套餐为推荐
          } else if (plan.name.includes('年度') || plan.name.includes('高级')) {
            features = [
              '8个设备同时观看',
              '4K HDR画质',
              '专属客服支持',
              '无限制观看时长',
              '离线下载功能',
              '家庭共享功能'
            ]
          } else {
            // 默认特性
            features = [
              `${plan.max_devices || 2}个设备同时观看`,
              '4K高清画质',
              '24/7技术支持',
              '无限制观看时长'
            ]
          }

          return {
            ...plan,
            price: parseFloat(plan.price), // 确保价格是数字
            duration_months: Math.ceil(plan.duration / 30), // 将天数转换为月数
            popular,
            features
          }
        })
        showMessage('套餐数据加载成功！', 'success')
      } else {
        showMessage('套餐数据格式错误', 'error')
      }
    } else {
      showMessage('套餐数据加载失败', 'error')
    }
  } catch (error) {
    console.log('使用默认数据，API连接失败:', error)
    showMessage('网络连接失败，使用默认数据', 'error')
  }
}

const goToLogin = () => {
  window.location.href = '/login'
}

const goToRegister = () => {
  window.location.href = '/login'
}

onMounted(() => {
  fetchRealData()
})
</script>

<style scoped>
/* 强制全屏样式 */
.fullscreen-home {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  overflow-y: auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #fff;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  width: 100%;
}

/* 按钮样式 */
.btn {
  display: inline-block;
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.btn-outline {
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-outline:hover {
  background: #667eea;
  color: white;
}

.btn-large {
  padding: 16px 32px;
  font-size: 16px;
}

.btn-small {
  padding: 8px 16px;
  font-size: 12px;
}

.btn-plan {
  width: 100%;
  margin-top: 20px;
}

/* 导航栏 - 固定在顶部 */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  z-index: 1000;
  height: 70px;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
  color: #2c3e50;
}

.logo-icon {
  font-size: 24px;
  margin-right: 8px;
}

.nav-menu {
  display: flex;
  gap: 30px;
}

.nav-link {
  color: #555;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #667eea;
}

.nav-buttons {
  display: flex;
  gap: 12px;
}

/* 英雄区域 - 全屏高度 */
.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 120px 0 80px;
  margin-top: 70px;
  min-height: calc(100vh - 70px);
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
}

.hero-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
  width: 100%;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.2rem;
  margin-bottom: 40px;
  opacity: 0.9;
  line-height: 1.6;
}

.hero-stats {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.hero-actions {
  display: flex;
  gap: 20px;
}

.hero-image {
  display: flex;
  justify-content: center;
  align-items: center;
}

.hero-graphic {
  position: relative;
  width: 300px;
  height: 300px;
}

.graphic-circle {
  width: 100%;
  height: 100%;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: rotate 20s linear infinite;
}

.graphic-dots {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 2px, transparent 2px);
  background-size: 20px 20px;
  border-radius: 50%;
  animation: pulse 3s ease-in-out infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
}

/* 区域标题 */
.section-header {
  text-align: center;
  margin-bottom: 60px;
}

.section-header h2 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 15px;
}

.section-header p {
  font-size: 1.1rem;
  color: #666;
}

/* 套餐区域 - 全屏宽度 */
.plans {
  padding: 100px 0;
  background: #f8f9fa;
  width: 100vw;
  margin-left: calc(-50vw + 50%);
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 30px;
}

.plan-card {
  background: white;
  border-radius: 12px;
  padding: 40px 30px;
  text-align: center;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  border: 2px solid transparent;
}

.plan-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.plan-popular {
  border-color: #667eea;
  transform: scale(1.05);
}

.plan-popular:hover {
  transform: scale(1.05) translateY(-10px);
}

.plan-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 6px 20px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
}

.plan-header h3 {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 20px;
}

.plan-price {
  margin-bottom: 30px;
}

.price-currency {
  font-size: 1.2rem;
  color: #666;
  vertical-align: top;
}

.price-amount {
  font-size: 3rem;
  font-weight: bold;
  color: #667eea;
}

.price-period {
  font-size: 1rem;
  color: #666;
}

.plan-features {
  margin-bottom: 30px;
}

.feature {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  text-align: left;
}

.feature-icon {
  color: #67c23a;
  font-weight: bold;
  margin-right: 10px;
  font-size: 1.1rem;
}

.feature-text {
  color: #555;
}

/* 功能特色区域 - 全屏宽度 */
.features {
  padding: 100px 0;
  background: white;
  width: 100vw;
  margin-left: calc(-50vw + 50%);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 40px;
}

.feature-card {
  text-align: center;
  padding: 40px 20px;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.feature-card:hover {
  background: #f8f9fa;
  transform: translateY(-5px);
}

.feature-card .feature-icon {
  font-size: 3rem;
  margin-bottom: 20px;
  display: block;
}

.feature-card h3 {
  font-size: 1.3rem;
  color: #2c3e50;
  margin-bottom: 15px;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}

/* API状态区域 - 全屏宽度 */
.api-status {
  padding: 40px 0;
  background: #f8f9fa;
  width: 100vw;
  margin-left: calc(-50vw + 50%);
}

.api-card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  max-width: 1200px;
  margin: 0 auto;
}

.api-card h3 {
  color: #2c3e50;
  margin-bottom: 20px;
}

.api-result {
  background: #2c3e50;
  color: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  overflow-x: auto;
}

.api-result pre {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  line-height: 1.4;
  white-space: pre-wrap;
}

/* 页脚 - 全屏宽度 */
.footer {
  background: #2c3e50;
  color: white;
  padding: 60px 0 20px;
  width: 100vw;
  margin-left: calc(-50vw + 50%);
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  margin-bottom: 40px;
}

.footer-section h4 {
  color: #fff;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.footer-section ul {
  list-style: none;
}

.footer-section li {
  margin-bottom: 10px;
}

.footer-section a {
  color: #bbb;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-section a:hover {
  color: #fff;
}

.footer-bottom {
  border-top: 1px solid #34495e;
  padding-top: 20px;
  text-align: center;
  color: #bbb;
}

/* 消息提示 - 固定定位 */
.message {
  position: fixed;
  top: 90px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  z-index: 1001;
  display: flex;
  align-items: center;
  gap: 10px;
  animation: slideIn 0.3s ease;
}

.message.success {
  background: #67c23a;
}

.message.error {
  background: #f56c6c;
}

.message.info {
  background: #409eff;
}

.message-close {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  padding: 0;
  margin-left: 10px;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }

  .hero-container {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .hero-title {
    font-size: 2.5rem;
  }

  .hero-stats {
    justify-content: center;
    flex-wrap: wrap;
    gap: 20px;
  }

  .hero-actions {
    justify-content: center;
    flex-wrap: wrap;
  }

  .plans-grid {
    grid-template-columns: 1fr;
  }

  .plan-popular {
    transform: none;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .message {
    right: 10px;
    left: 10px;
    top: 80px;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 2rem;
  }

  .section-header h2 {
    font-size: 2rem;
  }

  .plan-card {
    padding: 30px 20px;
  }

  .hero-actions {
    flex-direction: column;
    align-items: center;
  }

  .btn-large {
    width: 100%;
    max-width: 300px;
  }
}
</style>
