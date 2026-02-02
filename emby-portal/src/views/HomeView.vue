<script setup lang="ts">
import { ref } from 'vue'

const message = ref('欢迎使用Emby管理系统！')
const stats = ref({
  total: 1000,
  active: 850
})
</script>

<template>
  <div class="home-container">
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
    </div>
  </div>
</template>

<style scoped>
.home-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}



.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 80px 20px;
  text-align: center;
}

.hero-content h1 {
  font-size: 48px;
  margin-bottom: 20px;
  font-weight: 300;
}

.hero-content p {
  font-size: 20px;
  margin-bottom: 40px;
  opacity: 0.9;
}

.hero-stats {
  display: flex;
  justify-content: center;
  gap: 60px;
  margin-top: 60px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
}

.plans-section, .features-section {
  padding: 80px 20px;
}

.section-content {
  max-width: 1200px;
  margin: 0 auto;
}

.section-content h2 {
  text-align: center;
  font-size: 36px;
  margin-bottom: 60px;
  color: #2c3e50;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.plan-card {
  text-align: center;
  padding: 20px;
}

.plan-header h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #2c3e50;
}

.plan-price {
  margin-bottom: 30px;
}

.price {
  font-size: 36px;
  font-weight: bold;
  color: #409eff;
}

.period {
  font-size: 14px;
  color: #666;
}

.plan-features {
  margin-bottom: 30px;
}

.feature {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  color: #2c3e50;
}



.plan-description {
  color: #666;
  margin-bottom: 30px;
  line-height: 1.6;
}

.purchase-btn {
  width: 100%;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
}

.feature-item {
  text-align: center;
  padding: 20px;
}

.feature-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.feature-item h3 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #2c3e50;
}

.feature-item p {
  color: #666;
  line-height: 1.6;
}

.footer {
  background: #2c3e50;
  color: white;
  padding: 40px 20px;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-links {
  display: flex;
  gap: 20px;
}

.footer-links a {
  color: white;
  text-decoration: none;
  opacity: 0.8;
  transition: opacity 0.3s;
}

.footer-links a:hover {
  opacity: 1;
}

@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 32px;
  }

  .hero-stats {
    flex-direction: column;
    gap: 30px;
  }

  .footer-content {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
}
</style>
