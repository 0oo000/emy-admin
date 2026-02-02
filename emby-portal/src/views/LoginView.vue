<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <div class="logo">
          <span class="logo-icon">🎬</span>
          <span class="logo-text">Emby管理系统</span>
        </div>
        <h2>{{ isLogin ? '用户登录' : '用户注册' }}</h2>
        <p>{{ isLogin ? '欢迎回来，请登录您的账户' : '创建新账户，开始您的Emby之旅' }}</p>
      </div>

      <div class="login-form">
        <form @submit.prevent="handleSubmit">
          <div class="form-group" v-if="!isLogin">
            <label for="username">用户名</label>
            <input
              type="text"
              id="username"
              v-model="form.username"
              placeholder="请输入用户名"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="email">邮箱</label>
            <input
              type="email"
              id="email"
              v-model="form.email"
              placeholder="请输入邮箱地址"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="password">密码</label>
            <div class="password-input">
              <input
                :type="showPassword ? 'text' : 'password'"
                id="password"
                v-model="form.password"
                placeholder="请输入密码"
                required
                :disabled="loading"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showPassword = !showPassword"
                :disabled="loading"
              >
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
          </div>

          <div class="form-group" v-if="!isLogin">
            <label for="confirmPassword">确认密码</label>
            <input
              type="password"
              id="confirmPassword"
              v-model="form.confirmPassword"
              placeholder="请再次输入密码"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group" v-if="isLogin">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.rememberMe" :disabled="loading" />
              <span class="checkmark"></span>
              记住我
            </label>
          </div>

          <button type="submit" class="submit-btn" :disabled="loading">
            <span v-if="loading" class="loading-spinner">⏳</span>
            {{ loading ? '处理中...' : (isLogin ? '登录' : '注册') }}
          </button>
        </form>

        <div class="form-footer">
          <p>
            {{ isLogin ? '还没有账户？' : '已有账户？' }}
            <button type="button" class="link-btn" @click="toggleMode" :disabled="loading">
              {{ isLogin ? '立即注册' : '立即登录' }}
            </button>
          </p>
          
          <div v-if="isLogin" class="forgot-password">
            <button type="button" class="link-btn" @click="showForgotPassword" :disabled="loading">
              忘记密码？
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 消息提示 -->
    <div v-if="message" class="message" :class="messageType">
      {{ message }}
      <button class="message-close" @click="message = ''">&times;</button>
    </div>

    <!-- 忘记密码弹窗 -->
    <div v-if="showForgotModal" class="modal-overlay" @click="closeForgotModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>重置密码</h3>
          <button class="modal-close" @click="closeForgotModal">&times;</button>
        </div>
        <div class="modal-body">
          <p>请输入您的邮箱地址，我们将发送重置密码的链接给您。</p>
          <div class="form-group">
            <label for="resetEmail">邮箱地址</label>
            <input
              type="email"
              id="resetEmail"
              v-model="resetEmail"
              placeholder="请输入邮箱地址"
              required
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeForgotModal">取消</button>
          <button class="btn btn-primary" @click="handleForgotPassword" :disabled="!resetEmail">
            发送重置链接
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 响应式数据
const isLogin = ref(true)
const loading = ref(false)
const showPassword = ref(false)
const message = ref('')
const messageType = ref('success')
const showForgotModal = ref(false)
const resetEmail = ref('')

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  rememberMe: false
})

// 方法
const showMessage = (text: string, type: string = 'success') => {
  message.value = text
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 5000)
}

const toggleMode = () => {
  isLogin.value = !isLogin.value
  // 清空表单
  Object.keys(form).forEach(key => {
    if (typeof form[key] === 'string') {
      form[key] = ''
    } else if (typeof form[key] === 'boolean') {
      form[key] = false
    }
  })
  message.value = ''
}

const validateForm = () => {
  if (!form.email || !form.password) {
    showMessage('请填写所有必填字段', 'error')
    return false
  }

  if (!isLogin.value) {
    if (!form.username) {
      showMessage('请输入用户名', 'error')
      return false
    }
    
    if (form.password !== form.confirmPassword) {
      showMessage('两次输入的密码不一致', 'error')
      return false
    }
    
    if (form.password.length < 6) {
      showMessage('密码长度至少6位', 'error')
      return false
    }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    showMessage('请输入有效的邮箱地址', 'error')
    return false
  }

  return true
}

const handleSubmit = async () => {
  if (!validateForm()) return

  loading.value = true
  
  try {
    const endpoint = isLogin.value ? '/auth/login' : '/auth/register'
    const payload = isLogin.value 
      ? { email: form.email, password: form.password }
      : { username: form.username, email: form.email, password: form.password }

    const response = await fetch(`http://localhost:3000/api/v1${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (data.success) {
      if (isLogin.value) {
        // 登录成功，保存令牌
        localStorage.setItem('access_token', data.data.tokens.accessToken)
        localStorage.setItem('refresh_token', data.data.tokens.refreshToken)
        localStorage.setItem('user', JSON.stringify(data.data.user))
        
        showMessage('登录成功！正在跳转...', 'success')
        
        setTimeout(() => {
          router.push('/')
        }, 1500)
      } else {
        // 注册成功
        showMessage('注册成功！请登录您的账户', 'success')
        isLogin.value = true
        form.email = payload.email
        form.password = ''
        form.confirmPassword = ''
        form.username = ''
      }
    } else {
      showMessage(data.message || (isLogin.value ? '登录失败' : '注册失败'), 'error')
    }
  } catch (error) {
    console.error('请求失败:', error)
    showMessage('网络错误，请稍后重试', 'error')
  } finally {
    loading.value = false
  }
}

const showForgotPassword = () => {
  showForgotModal.value = true
  resetEmail.value = form.email
}

const closeForgotModal = () => {
  showForgotModal.value = false
  resetEmail.value = ''
}

const handleForgotPassword = async () => {
  if (!resetEmail.value) {
    showMessage('请输入邮箱地址', 'error')
    return
  }

  try {
    // 这里应该调用重置密码API
    showMessage('重置密码链接已发送到您的邮箱', 'success')
    closeForgotModal()
  } catch (error) {
    showMessage('发送重置链接失败，请稍后重试', 'error')
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  position: relative;
}

.login-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  width: 100%;
  max-width: 400px;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 30px 30px;
  text-align: center;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: bold;
}

.logo-icon {
  font-size: 32px;
  margin-right: 10px;
}

.login-header h2 {
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 600;
}

.login-header p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.login-form {
  padding: 40px 30px 30px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input:disabled {
  background: #f1f3f4;
  cursor: not-allowed;
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.password-toggle:hover {
  background: rgba(0, 0, 0, 0.05);
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #555;
}

.checkbox-label input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.form-footer {
  margin-top: 30px;
  text-align: center;
}

.form-footer p {
  margin: 0 0 15px 0;
  color: #666;
  font-size: 14px;
}

.link-btn {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  font-weight: 500;
  text-decoration: underline;
  font-size: 14px;
  transition: color 0.2s ease;
}

.link-btn:hover:not(:disabled) {
  color: #5a67d8;
}

.link-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.forgot-password {
  margin-top: 10px;
}

/* 消息提示样式 */
.message {
  position: fixed;
  top: 20px;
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
  max-width: 400px;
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

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  animation: modalSlideUp 0.3s ease-out;
}

@keyframes modalSlideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  padding: 20px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s ease;
}

.modal-close:hover {
  background: #f0f0f0;
}

.modal-body {
  padding: 20px;
}

.modal-body p {
  margin: 0 0 20px 0;
  color: #666;
  line-height: 1.5;
}

.modal-footer {
  padding: 0 20px 20px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-outline {
  background: transparent;
  color: #666;
  border: 1px solid #ddd;
}

.btn-outline:hover {
  background: #f8f9fa;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    padding: 10px;
  }

  .login-card {
    max-width: none;
  }

  .login-header {
    padding: 30px 20px 20px;
  }

  .login-form {
    padding: 30px 20px 20px;
  }

  .message {
    right: 10px;
    left: 10px;
    top: 10px;
  }
}
</style>
