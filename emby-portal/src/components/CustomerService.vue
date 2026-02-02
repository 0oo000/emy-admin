<template>
  <div class="customer-service-widget">
    <!-- 悬浮按钮 -->
    <transition name="bounce">
      <div 
        v-if="!isOpen" 
        class="cs-float-button"
        @click="toggleChat"
        :class="{ 'has-unread': unreadCount > 0 }"
      >
        <span class="cs-icon">💬</span>
        <span v-if="unreadCount > 0" class="cs-badge">{{ unreadCount }}</span>
      </div>
    </transition>

    <!-- 聊天窗口 -->
    <transition name="slide-up">
      <div v-if="isOpen" class="cs-chat-window">
        <!-- 头部 -->
        <div class="cs-header">
          <div class="cs-header-content">
            <span class="cs-header-icon">💬</span>
            <div class="cs-header-text">
              <h3>在线客服</h3>
              <p class="cs-status">
                <span class="cs-status-dot"></span>
                {{ isOnline ? '在线' : '离线' }}
              </p>
            </div>
          </div>
          <button class="cs-close-btn" @click="toggleChat">✕</button>
        </div>

        <!-- 消息区域 -->
        <div class="cs-messages" ref="messagesContainer">
          <div v-if="messages.length === 0" class="cs-welcome">
            <div class="cs-welcome-icon">👋</div>
            <h4>您好！有什么可以帮您？</h4>
            <p>请留下您的问题，我们会尽快回复</p>
          </div>

          <div 
            v-for="(msg, index) in messages" 
            :key="index"
            class="cs-message"
            :class="{ 'cs-message-user': msg.type === 'user', 'cs-message-system': msg.type === 'system' }"
          >
            <div class="cs-message-content">
              <p>{{ msg.text }}</p>
              <span class="cs-message-time">{{ formatTime(msg.time) }}</span>
            </div>
          </div>

          <div v-if="isLoading" class="cs-typing">
            <span></span><span></span><span></span>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="cs-input-area">
          <div v-if="!hasSubmittedInfo" class="cs-form">
            <input 
              v-model="userInfo.name" 
              type="text" 
              placeholder="您的姓名"
              class="cs-input"
              @keyup.enter="focusNextInput"
            />
            <input 
              v-model="userInfo.contact" 
              type="text" 
              placeholder="联系方式（邮箱/电话/Telegram）"
              class="cs-input"
              ref="contactInput"
              @keyup.enter="focusMessageInput"
            />
            <textarea 
              v-model="userInfo.message" 
              placeholder="请输入您的问题..."
              class="cs-textarea"
              rows="3"
              ref="messageInput"
              @keyup.ctrl.enter="sendMessage"
            ></textarea>
            <button 
              class="cs-send-btn" 
              @click="sendMessage"
              :disabled="!canSend || isLoading"
            >
              {{ isLoading ? '发送中...' : '发送消息' }}
            </button>
          </div>

          <div v-else class="cs-quick-message">
            <input 
              v-model="quickMessage" 
              type="text" 
              placeholder="继续输入消息..."
              class="cs-input"
              @keyup.enter="sendQuickMessage"
            />
            <button 
              class="cs-send-btn-small" 
              @click="sendQuickMessage"
              :disabled="!quickMessage.trim() || isLoading"
            >
              发送
            </button>
          </div>
        </div>

        <!-- 底部提示 -->
        <div class="cs-footer">
          <span class="cs-footer-text">由 Telegram Bot 提供支持</span>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import axios from 'axios'

const isOpen = ref(false)
const isOnline = ref(true)
const isLoading = ref(false)
const unreadCount = ref(0)
const hasSubmittedInfo = ref(false)
const sessionId = ref('')

const userInfo = ref({
  name: '',
  contact: '',
  message: ''
})

const quickMessage = ref('')
const messages = ref<any[]>([])

const messagesContainer = ref<HTMLElement | null>(null)
const contactInput = ref<HTMLInputElement | null>(null)
const messageInput = ref<HTMLTextAreaElement | null>(null)

const canSend = computed(() => {
  return userInfo.value.name.trim() && 
         userInfo.value.contact.trim() && 
         userInfo.value.message.trim()
})

const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    unreadCount.value = 0
    nextTick(() => {
      scrollToBottom()
    })
  }
}

const sendMessage = async () => {
  if (!canSend.value || isLoading.value) return

  isLoading.value = true

  try {
    // 添加用户消息到界面
    messages.value.push({
      type: 'user',
      text: userInfo.value.message,
      time: new Date()
    })

    // 发送到后端
    const response = await axios.post('/api/v1/customer-service/message', {
      name: userInfo.value.name,
      contact: userInfo.value.contact,
      message: userInfo.value.message,
      session_id: sessionId.value || undefined
    })

    if (response.data.success) {
      sessionId.value = response.data.data.session_id
      
      // 添加系统消息
      messages.value.push({
        type: 'system',
        text: '✅ 消息已发送！客服将通过您提供的联系方式回复您。',
        time: new Date()
      })

      hasSubmittedInfo.value = true
      
      // 清空表单
      userInfo.value.message = ''
    }

  } catch (error: any) {
    console.error('发送消息失败:', error)
    messages.value.push({
      type: 'system',
      text: '❌ 发送失败，请稍后重试',
      time: new Date()
    })
  } finally {
    isLoading.value = false
    nextTick(() => {
      scrollToBottom()
    })
  }
}

const sendQuickMessage = async () => {
  if (!quickMessage.value.trim() || isLoading.value) return

  isLoading.value = true

  try {
    messages.value.push({
      type: 'user',
      text: quickMessage.value,
      time: new Date()
    })

    const response = await axios.post('/api/v1/customer-service/message', {
      name: userInfo.value.name,
      contact: userInfo.value.contact,
      message: quickMessage.value,
      session_id: sessionId.value
    })

    if (response.data.success) {
      messages.value.push({
        type: 'system',
        text: '✅ 消息已发送',
        time: new Date()
      })
      
      quickMessage.value = ''
    }

  } catch (error) {
    console.error('发送消息失败:', error)
    messages.value.push({
      type: 'system',
      text: '❌ 发送失败',
      time: new Date()
    })
  } finally {
    isLoading.value = false
    nextTick(() => {
      scrollToBottom()
    })
  }
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const formatTime = (date: Date) => {
  return new Date(date).toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const focusNextInput = () => {
  contactInput.value?.focus()
}

const focusMessageInput = () => {
  messageInput.value?.focus()
}

// 从localStorage恢复会话
onMounted(() => {
  const savedSession = localStorage.getItem('cs_session_id')
  if (savedSession) {
    sessionId.value = savedSession
  }

  const savedUserInfo = localStorage.getItem('cs_user_info')
  if (savedUserInfo) {
    try {
      const parsed = JSON.parse(savedUserInfo)
      userInfo.value.name = parsed.name || ''
      userInfo.value.contact = parsed.contact || ''
      if (parsed.name && parsed.contact) {
        hasSubmittedInfo.value = true
      }
    } catch (e) {
      console.error('Failed to parse saved user info')
    }
  }
})

// 保存会话信息
const saveSession = () => {
  if (sessionId.value) {
    localStorage.setItem('cs_session_id', sessionId.value)
  }
  if (userInfo.value.name && userInfo.value.contact) {
    localStorage.setItem('cs_user_info', JSON.stringify({
      name: userInfo.value.name,
      contact: userInfo.value.contact
    }))
  }
}

// 监听会话变化
import { watch } from 'vue'
watch([sessionId, () => userInfo.value.name, () => userInfo.value.contact], () => {
  saveSession()
})
</script>

<style scoped>
/* 悬浮按钮 */
.cs-float-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  z-index: 9999;
}

.cs-float-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 30px rgba(102, 126, 234, 0.6);
}

.cs-icon {
  font-size: 28px;
}

.cs-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #ff4757;
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

/* 聊天窗口 */
.cs-chat-window {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 380px;
  height: 600px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  z-index: 9999;
  overflow: hidden;
}

/* 头部 */
.cs-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cs-header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cs-header-icon {
  font-size: 32px;
}

.cs-header-text h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.cs-status {
  margin: 4px 0 0 0;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
  opacity: 0.9;
}

.cs-status-dot {
  width: 8px;
  height: 8px;
  background: #2ecc71;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.cs-close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
}

.cs-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* 消息区域 */
.cs-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
}

.cs-welcome {
  text-align: center;
  padding: 40px 20px;
}

.cs-welcome-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.cs-welcome h4 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 18px;
}

.cs-welcome p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.cs-message {
  margin-bottom: 16px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.cs-message-content {
  display: inline-block;
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 12px;
  word-wrap: break-word;
}

.cs-message-user .cs-message-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  float: right;
  border-bottom-right-radius: 4px;
}

.cs-message-system .cs-message-content {
  background: white;
  color: #2c3e50;
  border: 1px solid #e1e8ed;
  float: left;
  border-bottom-left-radius: 4px;
}

.cs-message-content p {
  margin: 0 0 4px 0;
  line-height: 1.5;
}

.cs-message-time {
  font-size: 11px;
  opacity: 0.7;
}

.cs-typing {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: white;
  border-radius: 12px;
  width: fit-content;
  border: 1px solid #e1e8ed;
}

.cs-typing span {
  width: 8px;
  height: 8px;
  background: #95a5a6;
  border-radius: 50%;
  animation: typing 1.4s infinite;
}

.cs-typing span:nth-child(2) {
  animation-delay: 0.2s;
}

.cs-typing span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-10px); }
}

/* 输入区域 */
.cs-input-area {
  padding: 16px;
  background: white;
  border-top: 1px solid #e1e8ed;
}

.cs-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cs-input,
.cs-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  transition: border-color 0.2s;
}

.cs-input:focus,
.cs-textarea:focus {
  outline: none;
  border-color: #667eea;
}

.cs-textarea {
  resize: none;
}

.cs-send-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.cs-send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.cs-send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cs-quick-message {
  display: flex;
  gap: 8px;
}

.cs-send-btn-small {
  padding: 12px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.cs-send-btn-small:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 底部 */
.cs-footer {
  padding: 8px 16px;
  background: #f8f9fa;
  text-align: center;
  border-top: 1px solid #e1e8ed;
}

.cs-footer-text {
  font-size: 11px;
  color: #95a5a6;
}

/* 动画 */
.bounce-enter-active {
  animation: bounce-in 0.5s;
}

.bounce-leave-active {
  animation: bounce-out 0.3s;
}

@keyframes bounce-in {
  0% { transform: scale(0); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

@keyframes bounce-out {
  0% { transform: scale(1); }
  100% { transform: scale(0); }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(20px);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .cs-chat-window {
    width: calc(100vw - 40px);
    height: calc(100vh - 100px);
    bottom: 20px;
    right: 20px;
  }

  .cs-float-button {
    bottom: 20px;
    right: 20px;
  }
}
</style>

