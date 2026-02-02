<template>
  <div class="basic-test">
    <h1>基础测试页面</h1>
    <p>如果你能看到这个页面，说明Vue应用正常工作！</p>
    
    <div class="test-info">
      <h2>系统信息</h2>
      <ul>
        <li>Vue版本: {{ vueVersion }}</li>
        <li>当前时间: {{ currentTime }}</li>
        <li>页面状态: 正常加载</li>
      </ul>
    </div>
    
    <div class="test-buttons">
      <button @click="showAlert" class="btn">测试按钮</button>
      <button @click="updateTime" class="btn">更新时间</button>
    </div>
    
    <div class="test-data">
      <h2>测试数据</h2>
      <p>计数器: {{ counter }}</p>
      <button @click="increment" class="btn">增加</button>
      <button @click="decrement" class="btn">减少</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const vueVersion = ref('3.x')
const currentTime = ref('')
const counter = ref(0)

const showAlert = () => {
  alert('按钮点击成功！Vue应用正常工作！')
}

const updateTime = () => {
  currentTime.value = new Date().toLocaleString()
}

const increment = () => {
  counter.value++
}

const decrement = () => {
  counter.value--
}

onMounted(() => {
  updateTime()
})
</script>

<style scoped>
.basic-test {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
  font-family: Arial, sans-serif;
}

h1 {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 30px;
}

h2 {
  color: #409eff;
  margin-bottom: 15px;
}

.test-info, .test-buttons, .test-data {
  background: white;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

ul {
  list-style-type: none;
  padding: 0;
}

li {
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 10px 20px;
  margin: 5px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn:hover {
  background: #337ecc;
}

p {
  font-size: 16px;
  line-height: 1.6;
  color: #555;
}
</style>
