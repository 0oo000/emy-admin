import './assets/main.css'
// import './styles/modern-theme.css' // 禁用深色主题，使用Element Plus默认浅色主题

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import axios from 'axios'

import App from './App.vue'
import router from './router'

// 全局配置axios - 静默处理所有网络错误
axios.interceptors.response.use(
  response => response,
  error => {
    // 静默处理所有API错误，不在控制台显示
    // 只在开发环境下显示简化的错误信息
    if (import.meta.env.DEV) {
      // 不显示任何错误，完全静默
    }
    return Promise.reject(error)
  }
)

const app = createApp(App)

// Register all Element Plus icons
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
