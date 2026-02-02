<template>
  <div class="hello">
    <h1>Hello World!</h1>
    <p>前端服务器正在运行</p>
    <p>当前时间: {{ currentTime }}</p>
    <button @click="testBackend">测试后端连接</button>
    <div v-if="backendStatus">
      <h2>后端状态:</h2>
      <pre>{{ backendStatus }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const currentTime = ref(new Date().toLocaleString())
const backendStatus = ref('')

setInterval(() => {
  currentTime.value = new Date().toLocaleString()
}, 1000)

const testBackend = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/health')
    const data = await response.json()
    backendStatus.value = JSON.stringify(data, null, 2)
  } catch (error) {
    backendStatus.value = `连接失败: ${error}`
  }
}

onMounted(() => {
  console.log('HelloWorld component mounted!')
})
</script>

<style scoped>
.hello {
  padding: 40px;
  text-align: center;
}

h1 {
  color: #42b983;
  font-size: 48px;
  margin-bottom: 20px;
}

p {
  font-size: 24px;
  margin: 10px 0;
}

button {
  padding: 12px 24px;
  font-size: 18px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
}

button:hover {
  background: #35a372;
}

pre {
  text-align: left;
  background: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-top: 20px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}
</style>

