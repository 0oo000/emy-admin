<template>
  <div class="emby-cluster-management">
    <div class="header">
      <h2>Emby集群管理</h2>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加集群
      </el-button>
    </div>

    <!-- 集群统计 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalClusters }}</div>
          <div class="stat-label">总集群数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.activeClusters }}</div>
          <div class="stat-label">活跃集群</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalUsers }}</div>
          <div class="stat-label">总用户数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalStreams }}</div>
          <div class="stat-label">活跃流</div>
        </div>
      </el-card>
    </div>

    <!-- 标签页切换 -->
    <el-tabs v-model="activeTab" class="cluster-tabs">
      <!-- 集群列表标签页 -->
      <el-tab-pane label="集群列表" name="clusters">
        <el-card class="cluster-list">
          <template #header>
            <div class="card-header">
              <span>集群列表</span>
              <div class="header-actions">
                <el-button size="small" @click="performAllHealthChecks">
                  <el-icon><Refresh /></el-icon>
                  全部健康检查
                </el-button>
                <el-button size="small" @click="syncAllClusters">
                  <el-icon><Connection /></el-icon>
                  同步所有集群
                </el-button>
              </div>
            </div>
          </template>

      <el-table :data="clusters" v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="集群名称" min-width="120" />
        <el-table-column label="服务器地址" min-width="200">
          <template #default="{ row }">
            <el-link :href="row.url" target="_blank" type="primary">
              {{ row.url }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag 
              :type="getStatusType(row.status, row.is_online)"
              size="small"
            >
              {{ getStatusText(row.status, row.is_online) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="用户数" width="100">
          <template #default="{ row }">
            {{ row.current_users }} / {{ row.max_users }}
          </template>
        </el-table-column>
        <el-table-column label="负载" width="120">
          <template #default="{ row }">
            <div class="load-info">
              <div>CPU: {{ row.cpu_usage }}%</div>
              <div>内存: {{ row.memory_usage }}%</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="响应时间" width="100">
          <template #default="{ row }">
            <span :class="getResponseTimeClass(row.response_time)">
              {{ row.response_time }}ms
            </span>
          </template>
        </el-table-column>
        <el-table-column label="地区" width="80" prop="region" />
        <el-table-column label="优先级" width="80" prop="priority" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editCluster(row)">编辑</el-button>
            <el-button size="small" @click="performHealthCheck(row.id)">检查</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteCluster(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 同步失败记录标签页 -->
      <el-tab-pane name="sync-failures">
        <template #label>
          <span>
            同步失败记录
            <el-badge
              v-if="syncFailures.length > 0"
              :value="syncFailures.length"
              class="item"
              type="danger"
            />
          </span>
        </template>

        <el-card class="sync-failures-card">
          <template #header>
            <div class="card-header">
              <span>待处理的同步失败记录</span>
              <div class="header-actions">
                <el-button size="small" @click="loadSyncFailures">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
                <el-button
                  size="small"
                  type="primary"
                  @click="retryAllFailures"
                  :disabled="syncFailures.length === 0"
                >
                  <el-icon><RefreshRight /></el-icon>
                  重试所有失败
                </el-button>
              </div>
            </div>
          </template>

          <el-table :data="syncFailures" v-loading="loadingFailures">
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column label="集群" min-width="120">
              <template #default="{ row }">
                {{ getClusterName(row.cluster_id) }}
              </template>
            </el-table-column>
            <el-table-column label="操作类型" width="120">
              <template #default="{ row }">
                <el-tag size="small">{{ getOperationTypeText(row.operation_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="用户信息" min-width="150">
              <template #default="{ row }">
                <div v-if="row.user_data">
                  <div>用户名: {{ row.user_data.username || row.user_data.Name }}</div>
                  <div v-if="row.user_data.display_name">显示名: {{ row.user_data.display_name }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="错误信息" min-width="200">
              <template #default="{ row }">
                <el-tooltip :content="row.error_message" placement="top">
                  <span class="error-message">{{ row.error_message }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column label="重试次数" width="100">
              <template #default="{ row }">
                <el-tag :type="row.retry_count >= 5 ? 'danger' : 'warning'" size="small">
                  {{ row.retry_count }} / 5
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getFailureStatusType(row.status)" size="small">
                  {{ getFailureStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  size="small"
                  type="primary"
                  @click="retrySingleFailure(row.id)"
                  :disabled="row.status === 'completed'"
                >
                  重试
                </el-button>
                <el-button
                  size="small"
                  @click="viewFailureDetail(row)"
                >
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="syncFailures.length === 0" class="empty-state">
            <el-empty description="暂无同步失败记录" />
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加/编辑集群对话框 -->
    <el-dialog 
      :title="editingCluster ? '编辑集群' : '添加集群'"
      v-model="showAddDialog"
      width="600px"
    >
      <el-form 
        :model="clusterForm" 
        :rules="clusterRules" 
        ref="clusterFormRef"
        label-width="120px"
      >
        <el-form-item label="集群名称" prop="name">
          <el-input v-model="clusterForm.name" placeholder="请输入集群名称" />
        </el-form-item>
        <el-form-item label="服务器地址" prop="url">
          <el-input v-model="clusterForm.url" placeholder="http://example.com:8096" />
        </el-form-item>
        <el-form-item label="API密钥" prop="api_key">
          <el-input 
            v-model="clusterForm.api_key" 
            type="password" 
            show-password
            placeholder="请输入Emby API密钥"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="clusterForm.status">
            <el-option label="活跃" value="active" />
            <el-option label="非活跃" value="inactive" />
            <el-option label="维护中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number 
            v-model="clusterForm.priority" 
            :min="0" 
            :max="999"
            placeholder="数值越大优先级越高"
          />
        </el-form-item>
        <el-form-item label="最大用户数" prop="max_users">
          <el-input-number 
            v-model="clusterForm.max_users" 
            :min="1" 
            :max="10000"
          />
        </el-form-item>
        <el-form-item label="负载均衡策略" prop="load_balance_strategy">
          <el-select v-model="clusterForm.load_balance_strategy">
            <el-option label="轮询" value="round_robin" />
            <el-option label="最少用户" value="least_users" />
            <el-option label="最低负载" value="least_load" />
            <el-option label="优先级" value="priority" />
          </el-select>
        </el-form-item>
        <el-form-item label="地区" prop="region">
          <el-input v-model="clusterForm.region" placeholder="如：CN-East" />
        </el-form-item>
        <el-form-item label="自动同步">
          <el-switch v-model="clusterForm.auto_sync" />
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input 
            v-model="clusterForm.notes" 
            type="textarea" 
            :rows="3"
            placeholder="集群备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveCluster" :loading="saving">
          {{ editingCluster ? '更新' : '添加' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 高级操作进度弹窗 -->
    <el-dialog
      v-model="progressDialogVisible"
      :title="progressDialog.title"
      width="600px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="progressDialog.allowClose"
    >
      <div class="progress-dialog-content">
        <!-- 总体进度 -->
        <div class="overall-progress">
          <div class="progress-header">
            <span class="progress-title">{{ progressDialog.subtitle }}</span>
            <span class="progress-percentage">{{ Math.round(progressDialog.progress) }}%</span>
          </div>
          <el-progress
            :percentage="progressDialog.progress"
            :status="progressDialog.status"
            :stroke-width="8"
            :show-text="false"
          />
          <div class="progress-info">
            <span>{{ progressDialog.currentStep }} / {{ progressDialog.totalSteps }}</span>
            <span>预计剩余时间: {{ progressDialog.estimatedTime }}</span>
          </div>
        </div>

        <!-- 集群详细状态 -->
        <div class="cluster-details" v-if="progressDialog.showDetails">
          <h4>集群状态详情</h4>
          <div class="cluster-list">
            <div
              v-for="cluster in progressDialog.clusterStatus"
              :key="cluster.id"
              class="cluster-item"
              :class="cluster.status"
            >
              <div class="cluster-info">
                <el-icon class="status-icon">
                  <Loading v-if="cluster.status === 'processing'" />
                  <Check v-else-if="cluster.status === 'success'" />
                  <Close v-else-if="cluster.status === 'error'" />
                  <Clock v-else />
                </el-icon>
                <span class="cluster-name">{{ cluster.name }}</span>
                <span class="cluster-url">{{ cluster.url }}</span>
              </div>
              <div class="cluster-result">
                <span class="status-text">{{ cluster.statusText }}</span>
                <span class="response-time" v-if="cluster.responseTime">{{ cluster.responseTime }}ms</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作日志 -->
        <div class="operation-logs" v-if="progressDialog.showLogs">
          <h4>操作日志</h4>
          <div class="logs-container">
            <div
              v-for="(log, index) in progressDialog.logs"
              :key="index"
              class="log-item"
              :class="log.type"
            >
              <span class="log-time">{{ log.time }}</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="operation-stats" v-if="progressDialog.showStats">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ progressDialog.stats.success }}</div>
              <div class="stat-label">成功</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ progressDialog.stats.failed }}</div>
              <div class="stat-label">失败</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ progressDialog.stats.total }}</div>
              <div class="stat-label">总计</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ progressDialog.stats.duration }}s</div>
              <div class="stat-label">耗时</div>
            </div>
          </div>
        </div>
      </div>

      <template #footer v-if="progressDialog.allowClose">
        <div class="dialog-footer">
          <el-button @click="closeProgressDialog">关闭</el-button>
          <el-button
            type="primary"
            @click="downloadReport"
            v-if="progressDialog.completed"
          >
            下载报告
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 同步失败详情对话框 -->
    <el-dialog
      v-model="showFailureDetailDialog"
      title="同步失败详情"
      width="700px"
    >
      <div v-if="selectedFailure" class="failure-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="失败ID">{{ selectedFailure.id }}</el-descriptions-item>
          <el-descriptions-item label="集群">{{ getClusterName(selectedFailure.cluster_id) }}</el-descriptions-item>
          <el-descriptions-item label="操作类型">{{ getOperationTypeText(selectedFailure.operation_type) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getFailureStatusType(selectedFailure.status)">
              {{ getFailureStatusText(selectedFailure.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="重试次数">{{ selectedFailure.retry_count }} / 5</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(selectedFailure.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="最后重试时间" v-if="selectedFailure.last_retry_at">
            {{ formatDate(selectedFailure.last_retry_at) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDate(selectedFailure.updated_at) }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>用户数据</el-divider>
        <el-card class="user-data-card">
          <pre>{{ JSON.stringify(selectedFailure.user_data, null, 2) }}</pre>
        </el-card>

        <el-divider>错误信息</el-divider>
        <el-alert
          :title="selectedFailure.error_message"
          type="error"
          :closable="false"
          show-icon
        />
      </div>

      <template #footer>
        <el-button @click="showFailureDetailDialog = false">关闭</el-button>
        <el-button
          type="primary"
          @click="retrySingleFailure(selectedFailure.id)"
          :disabled="selectedFailure.status === 'completed'"
        >
          立即重试
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Connection, Loading, Check, Close, Clock, RefreshRight } from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showAddDialog = ref(false)
const editingCluster = ref(null)
const clusters = ref([])
const stats = ref({
  totalClusters: 0,
  activeClusters: 0,
  totalUsers: 0,
  totalStreams: 0
})

// 标签页
const activeTab = ref('clusters')

// 同步失败记录
const syncFailures = ref([])
const loadingFailures = ref(false)
const showFailureDetailDialog = ref(false)
const selectedFailure = ref(null)

// 进度弹窗数据
const progressDialogVisible = ref(false)
const progressDialog = reactive({
  title: '',
  subtitle: '',
  progress: 0,
  status: '',
  currentStep: 0,
  totalSteps: 0,
  estimatedTime: '计算中...',
  allowClose: false,
  completed: false,
  showDetails: true,
  showLogs: true,
  showStats: false,
  clusterStatus: [],
  logs: [],
  stats: {
    success: 0,
    failed: 0,
    total: 0,
    duration: 0
  }
})

// 表单数据
const clusterForm = reactive({
  name: '',
  url: '',
  api_key: '',
  status: 'active',
  priority: 0,
  max_users: 100,
  load_balance_strategy: 'round_robin',
  region: '',
  auto_sync: true,
  notes: ''
})

// 表单验证规则
const clusterRules = {
  name: [
    { required: true, message: '请输入集群名称', trigger: 'blur' }
  ],
  url: [
    { required: true, message: '请输入服务器地址', trigger: 'blur' },
    { type: 'url', message: '请输入有效的URL地址', trigger: 'blur' }
  ],
  api_key: [
    { required: true, message: '请输入API密钥', trigger: 'blur' }
  ]
}

const clusterFormRef = ref()

// 获取集群列表
const fetchClusters = async () => {
  loading.value = true
  try {
    const response = await axios.get('http://localhost:3000/api/v1/admin/emby-clusters')
    clusters.value = response.data.data || []
  } catch (error) {
    console.error('获取集群列表失败:', error)
    ElMessage.error('获取集群列表失败')
  } finally {
    loading.value = false
  }
}

// 获取集群统计
const fetchStats = async () => {
  try {
    // 从集群列表计算统计数据
    const totalClusters = clusters.value.length
    const activeClusters = clusters.value.filter(c => c.status === 'active' && c.is_online).length
    const totalUsers = clusters.value.reduce((sum, c) => sum + (c.current_users || 0), 0)
    const totalStreams = clusters.value.reduce((sum, c) => sum + (c.active_streams || 0), 0)

    stats.value = {
      totalClusters,
      activeClusters,
      totalUsers,
      totalStreams
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 状态相关方法
const getStatusType = (status, isOnline) => {
  if (!isOnline) return 'danger'
  switch (status) {
    case 'active': return 'success'
    case 'inactive': return 'info'
    case 'maintenance': return 'warning'
    default: return 'info'
  }
}

const getStatusText = (status, isOnline) => {
  if (!isOnline) return '离线'
  switch (status) {
    case 'active': return '活跃'
    case 'inactive': return '非活跃'
    case 'maintenance': return '维护中'
    default: return '未知'
  }
}

const getResponseTimeClass = (responseTime) => {
  if (responseTime === 0) return 'response-offline'
  if (responseTime < 100) return 'response-good'
  if (responseTime < 500) return 'response-normal'
  return 'response-slow'
}

// 编辑集群
const editCluster = (cluster) => {
  editingCluster.value = cluster
  Object.assign(clusterForm, cluster)
  showAddDialog.value = true
}

// 保存集群
const saveCluster = async () => {
  if (!clusterFormRef.value) return

  try {
    await clusterFormRef.value.validate()
    saving.value = true

    if (editingCluster.value) {
      // 更新现有集群
      const response = await axios.patch(
        `http://localhost:3000/api/v1/admin/emby-clusters/${editingCluster.value.id}`,
        clusterForm
      )
      if (response.data.success) {
        await fetchClusters()
        ElMessage.success('集群更新成功')
      }
    } else {
      // 添加新集群
      const response = await axios.post(
        'http://localhost:3000/api/v1/admin/emby-clusters',
        clusterForm
      )
      if (response.data.success) {
        await fetchClusters()
        ElMessage.success('集群添加成功')
      }
    }

    showAddDialog.value = false
    resetForm()
    await fetchStats()
  } catch (error) {
    console.error('保存集群失败:', error)
    ElMessage.error('操作失败')
  } finally {
    saving.value = false
  }
}

// 删除集群
const deleteCluster = async (cluster) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除集群 "${cluster.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const response = await axios.delete(
      `http://localhost:3000/api/v1/admin/emby-clusters/${cluster.id}`
    )

    if (response.data.success) {
      await fetchClusters()
      ElMessage.success('集群删除成功')
      await fetchStats()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除集群失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 健康检查
const performHealthCheck = async (clusterId) => {
  try {
    const response = await axios.post(
      `http://localhost:3000/api/v1/admin/emby-clusters/${clusterId}/health-check`
    )

    if (response.data.success) {
      await fetchClusters()
      ElMessage.success('健康检查完成')
      await fetchStats()
    }
  } catch (error) {
    console.error('健康检查失败:', error)
    ElMessage.error('健康检查失败')
  }
}

const performAllHealthChecks = async () => {
  // 初始化进度弹窗
  initProgressDialog('集群健康检查', '正在检查所有集群的健康状态...', clusters.value.length)
  progressDialogVisible.value = true

  const startTime = Date.now()
  let successCount = 0
  let failedCount = 0

  try {
    // 初始化集群状态
    progressDialog.clusterStatus = clusters.value.map(cluster => ({
      id: cluster.id,
      name: cluster.name,
      url: cluster.url,
      status: 'waiting',
      statusText: '等待检查',
      responseTime: null
    }))

    addLog('info', '开始执行集群健康检查')

    // 调用后端API执行全部健康检查
    try {
      // 更新UI显示正在检查
      progressDialog.clusterStatus.forEach(cs => {
        cs.status = 'processing'
        cs.statusText = '检查中...'
      })
      progressDialog.progress = 50

      const response = await axios.post('http://localhost:3000/api/v1/admin/emby-clusters/health-check-all')

      if (response.data.success) {
        // 重新获取集群数据以获取最新状态
        await fetchClusters()

        // 更新进度显示
        progressDialog.clusterStatus.forEach((cs, i) => {
          const cluster = clusters.value.find(c => c.id === cs.id)
          if (cluster) {
            if (cluster.is_online) {
              cs.status = 'success'
              cs.statusText = '健康'
              cs.responseTime = cluster.response_time
              successCount++
              addLog('success', `${cluster.name} 检查完成 - 响应时间: ${cluster.response_time}ms`)
            } else {
              cs.status = 'error'
              cs.statusText = '异常'
              failedCount++
              addLog('error', `${cluster.name} 检查失败 - 连接超时`)
            }
          }
        })

        progressDialog.progress = 100
        progressDialog.currentStep = clusters.value.length
      }
    } catch (error) {
      addLog('error', '健康检查API调用失败')
      failedCount = clusters.value.length
      progressDialog.clusterStatus.forEach(cs => {
        cs.status = 'error'
        cs.statusText = 'API调用失败'
      })
    }

    // 完成检查
    const duration = Math.round((Date.now() - startTime) / 1000)
    progressDialog.completed = true
    progressDialog.allowClose = true
    progressDialog.showStats = true
    progressDialog.status = failedCount === 0 ? 'success' : 'warning'
    progressDialog.subtitle = '健康检查已完成'
    progressDialog.estimatedTime = '已完成'

    // 更新统计信息
    progressDialog.stats = {
      success: successCount,
      failed: failedCount,
      total: clusters.value.length,
      duration
    }

    addLog('success', `健康检查完成 - 成功: ${successCount}, 失败: ${failedCount}, 耗时: ${duration}秒`)
    await fetchStats()

  } catch (error) {
    addLog('error', '健康检查过程中发生错误')
    progressDialog.status = 'exception'
    progressDialog.allowClose = true
  }
}

// 同步所有集群
const syncAllClusters = async () => {
  // 初始化进度弹窗
  initProgressDialog('集群数据同步', '正在同步所有集群的用户数据和配置...', clusters.value.length)
  progressDialogVisible.value = true

  const startTime = Date.now()
  let successCount = 0
  let failedCount = 0

  try {
    // 初始化集群状态
    progressDialog.clusterStatus = clusters.value.map(cluster => ({
      id: cluster.id,
      name: cluster.name,
      url: cluster.url,
      status: 'waiting',
      statusText: '等待同步',
      responseTime: null
    }))

    addLog('info', '开始执行集群数据同步')

    // 调用后端API执行同步
    try {
      // 更新UI显示正在同步
      progressDialog.clusterStatus.forEach(cs => {
        cs.status = 'processing'
        cs.statusText = '同步中...'
      })
      progressDialog.progress = 50

      const response = await axios.post('http://localhost:3000/api/v1/admin/emby-clusters/sync-all')

      if (response.data.success) {
        // 重新获取集群数据以获取最新状态
        await fetchClusters()

        // 更新进度显示
        progressDialog.clusterStatus.forEach((cs, i) => {
          const cluster = clusters.value.find(c => c.id === cs.id)
          if (cluster) {
            cs.status = 'success'
            cs.statusText = '同步完成'
            successCount++
            addLog('success', `${cluster.name} 同步完成 - 用户数: ${cluster.current_users}`)
          }
        })

        progressDialog.progress = 100
        progressDialog.currentStep = clusters.value.length
      }
    } catch (error) {
      addLog('error', '同步API调用失败')
      failedCount = clusters.value.length
      progressDialog.clusterStatus.forEach(cs => {
        cs.status = 'error'
        cs.statusText = 'API调用失败'
      })
    }

    // 完成同步
    const duration = Math.round((Date.now() - startTime) / 1000)
    progressDialog.completed = true
    progressDialog.allowClose = true
    progressDialog.showStats = true
    progressDialog.status = failedCount === 0 ? 'success' : 'warning'
    progressDialog.subtitle = '数据同步已完成'
    progressDialog.estimatedTime = '已完成'

    // 更新统计信息
    progressDialog.stats = {
      success: successCount,
      failed: failedCount,
      total: clusters.value.length,
      duration
    }

    addLog('success', `数据同步完成 - 成功: ${successCount}, 失败: ${failedCount}, 耗时: ${duration}秒`)
    await fetchStats()

  } catch (error) {
    addLog('error', '数据同步过程中发生错误')
    progressDialog.status = 'exception'
    progressDialog.allowClose = true
  }
}

// 重置表单
const resetForm = () => {
  editingCluster.value = null
  Object.assign(clusterForm, {
    name: '',
    url: '',
    api_key: '',
    status: 'active',
    priority: 0,
    max_users: 100,
    load_balance_strategy: 'round_robin',
    region: '',
    auto_sync: true,
    notes: ''
  })
  clusterFormRef.value?.resetFields()
}

// 进度弹窗辅助函数
const initProgressDialog = (title, subtitle, totalSteps) => {
  Object.assign(progressDialog, {
    title,
    subtitle,
    progress: 0,
    status: '',
    currentStep: 0,
    totalSteps,
    estimatedTime: '计算中...',
    allowClose: false,
    completed: false,
    showDetails: true,
    showLogs: true,
    showStats: false,
    clusterStatus: [],
    logs: [],
    stats: {
      success: 0,
      failed: 0,
      total: 0,
      duration: 0
    }
  })
}

const addLog = (type, message) => {
  const now = new Date()
  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`

  progressDialog.logs.push({
    type,
    time,
    message
  })

  // 限制日志数量
  if (progressDialog.logs.length > 50) {
    progressDialog.logs.shift()
  }
}

const updateEstimatedTime = (startTime, currentStep, totalSteps) => {
  const elapsed = (Date.now() - startTime) / 1000
  const avgTimePerStep = elapsed / currentStep
  const remaining = (totalSteps - currentStep) * avgTimePerStep
  progressDialog.estimatedTime = remaining > 0 ? `${Math.ceil(remaining)}秒` : '即将完成'
}

const closeProgressDialog = () => {
  progressDialogVisible.value = false
}

const downloadReport = () => {
  const report = {
    timestamp: new Date().toISOString(),
    operation: progressDialog.title,
    stats: progressDialog.stats,
    clusters: progressDialog.clusterStatus,
    logs: progressDialog.logs
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `cluster-operation-report-${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已下载')
}

// 同步失败记录相关方法
const loadSyncFailures = async () => {
  loadingFailures.value = true
  try {
    const response = await axios.get('http://localhost:3000/api/v1/admin/emby-clusters/sync-failures')
    syncFailures.value = response.data.data || []
    ElMessage.success(`加载了 ${syncFailures.value.length} 条失败记录`)
  } catch (error) {
    console.error('获取同步失败记录失败:', error)
    ElMessage.error('获取同步失败记录失败')
  } finally {
    loadingFailures.value = false
  }
}

const retrySingleFailure = async (failureId) => {
  try {
    const response = await axios.post(`http://localhost:3000/api/v1/admin/emby-clusters/sync-failures/${failureId}/retry`)
    if (response.data.success) {
      ElMessage.success('重试成功')
      await loadSyncFailures()
      showFailureDetailDialog.value = false
    } else {
      ElMessage.error(response.data.message || '重试失败')
    }
  } catch (error) {
    console.error('重试失败:', error)
    ElMessage.error('重试失败: ' + (error.response?.data?.message || error.message))
  }
}

const retryAllFailures = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要重试所有 ${syncFailures.value.length} 条失败记录吗？`,
      '批量重试',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const loading = ElMessage({
      message: '正在批量重试...',
      type: 'info',
      duration: 0
    })

    const response = await axios.post('http://localhost:3000/api/v1/admin/emby-clusters/sync-failures/retry-all')
    loading.close()

    if (response.data.success) {
      const result = response.data.data
      ElMessage.success(`重试完成: 成功 ${result.success} 条, 失败 ${result.failed} 条`)
      await loadSyncFailures()
    } else {
      ElMessage.error('批量重试失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量重试失败:', error)
      ElMessage.error('批量重试失败: ' + (error.response?.data?.message || error.message))
    }
  }
}

const viewFailureDetail = (failure) => {
  selectedFailure.value = failure
  showFailureDetailDialog.value = true
}

const getClusterName = (clusterId) => {
  const cluster = clusters.value.find(c => c.id === clusterId)
  return cluster ? cluster.name : `集群 #${clusterId}`
}

const getOperationTypeText = (type) => {
  const types = {
    'create_user': '创建用户',
    'update_user': '更新用户',
    'delete_user': '删除用户',
    'update_policy': '更新策略',
    'reset_password': '重置密码'
  }
  return types[type] || type
}

const getFailureStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'retrying': 'info',
    'failed': 'danger',
    'completed': 'success'
  }
  return types[status] || 'info'
}

const getFailureStatusText = (status) => {
  const texts = {
    'pending': '待处理',
    'retrying': '重试中',
    'failed': '失败',
    'completed': '已完成'
  }
  return texts[status] || status
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 初始化
onMounted(async () => {
  try {
    await fetchClusters()
    await fetchStats()
    await loadSyncFailures() // 加载同步失败记录
  } catch (error) {
    console.error('初始化失败:', error)
    // 如果获取失败，使用模拟数据
    clusters.value = [
      {
        id: 1,
        name: '主集群',
        url: 'http://emby1.example.com:8096',
        api_key: '****',
        status: 'active',
        is_online: true,
        current_users: 45,
        max_users: 100,
        cpu_usage: 35,
        memory_usage: 60,
        response_time: 120,
        region: 'CN-East',
        priority: 100,
        load_balance_strategy: 'round_robin',
        auto_sync: true,
        active_streams: 28,
        notes: '主要服务集群'
      },
      {
        id: 2,
        name: '备用集群',
        url: 'http://emby2.example.com:8096',
        api_key: '****',
        status: 'active',
        is_online: true,
        current_users: 23,
        max_users: 80,
        cpu_usage: 20,
        memory_usage: 45,
        response_time: 95,
        region: 'CN-West',
        priority: 80,
        load_balance_strategy: 'least_users',
        auto_sync: true,
        active_streams: 15,
        notes: '备用服务集群'
      }
    ]
    await fetchStats()
  }
})
</script>

<style scoped>
.emby-cluster-management {
  padding: 20px;
  background: #f0f2f5;
  min-height: 100vh;
  color: #303133;
}

.emby-cluster-management h2 {
  color: #303133;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  background: #fff;
}

.stat-content {
  padding: 10px;
}

.stat-number {
  font-size: 2em;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  color: #606266;
  margin-top: 5px;
}

.cluster-list {
  margin-top: 20px;
  background: #fff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #303133;
}

.card-header span {
  color: #303133;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.load-info {
  font-size: 12px;
  line-height: 1.2;
  color: #606266;
}

.response-good {
  color: #67c23a;
}

.response-normal {
  color: #e6a23c;
}

.response-slow {
  color: #f56c6c;
}

.response-offline {
  color: #909399;
}

/* 进度弹窗样式 */
.progress-dialog-content {
  padding: 10px 0;
}

.overall-progress {
  margin-bottom: 30px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.progress-percentage {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.cluster-details h4,
.operation-logs h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
}

.cluster-list {
  max-height: 200px;
  overflow-y: auto;
}

.cluster-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
}

.cluster-item.processing {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.cluster-item.success {
  border-color: #67c23a;
  background-color: #f0f9ff;
}

.cluster-item.error {
  border-color: #f56c6c;
  background-color: #fef0f0;
}

.cluster-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.status-icon {
  margin-right: 10px;
  font-size: 16px;
}

.cluster-item.processing .status-icon {
  color: #409eff;
}

.cluster-item.success .status-icon {
  color: #67c23a;
}

.cluster-item.error .status-icon {
  color: #f56c6c;
}

.cluster-item.waiting .status-icon {
  color: #909399;
}

.cluster-name {
  font-weight: 500;
  margin-right: 15px;
  min-width: 100px;
}

.cluster-url {
  color: #909399;
  font-size: 12px;
  flex: 1;
}

.cluster-result {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.status-text {
  font-size: 12px;
  font-weight: 500;
}

.response-time {
  font-size: 11px;
  color: #909399;
  margin-top: 2px;
}

.logs-container {
  max-height: 150px;
  overflow-y: auto;
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 10px;
}

.log-item {
  display: flex;
  margin-bottom: 6px;
  font-size: 12px;
  line-height: 1.4;
}

.log-time {
  color: #909399;
  margin-right: 10px;
  min-width: 60px;
}

.log-message {
  flex: 1;
}

.log-item.info .log-message {
  color: #303133;
}

.log-item.success .log-message {
  color: #67c23a;
}

.log-item.error .log-message {
  color: #f56c6c;
}

.operation-stats {
  margin-top: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

/* 同步失败记录样式 */
.cluster-tabs {
  margin-top: 20px;
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.cluster-tabs :deep(.el-tabs__header) {
  background: #fff;
}

.cluster-tabs :deep(.el-tabs__item) {
  color: #606266;
}

.cluster-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
}

.sync-failures-card {
  min-height: 400px;
  background: #fff;
}

.sync-failures-card :deep(.el-card__header) {
  background: #fff;
  color: #303133;
}

.error-message {
  display: block;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #f56c6c;
  font-size: 12px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
  color: #909399;
}

.failure-detail {
  padding: 10px 0;
  color: #303133;
}

.failure-detail :deep(.el-descriptions__label) {
  color: #606266;
}

.failure-detail :deep(.el-descriptions__content) {
  color: #303133;
}

.user-data-card {
  margin-top: 10px;
  background-color: #f5f7fa;
}

.user-data-card pre {
  margin: 0;
  padding: 10px;
  font-size: 12px;
  line-height: 1.5;
  color: #303133;
  overflow-x: auto;
}

/* 确保表格文字可见 */
.emby-cluster-management :deep(.el-table) {
  color: #606266;
  background: #fff;
}

.emby-cluster-management :deep(.el-table th) {
  color: #303133;
  background: #f5f7fa;
}

.emby-cluster-management :deep(.el-table td) {
  color: #606266;
}

.emby-cluster-management :deep(.el-table__empty-text) {
  color: #909399;
}

/* 确保所有卡片背景为白色 */
.emby-cluster-management :deep(.el-card) {
  background: #fff;
  color: #303133;
}

.emby-cluster-management :deep(.el-card__header) {
  background: #fff;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
}

.emby-cluster-management :deep(.el-card__body) {
  background: #fff;
  color: #303133;
}

/* 对话框样式 */
.emby-cluster-management :deep(.el-dialog) {
  background: #fff;
}

.emby-cluster-management :deep(.el-dialog__header) {
  background: #fff;
  color: #303133;
}

.emby-cluster-management :deep(.el-dialog__body) {
  background: #fff;
  color: #303133;
}

/* 表单样式 */
.emby-cluster-management :deep(.el-form-item__label) {
  color: #606266;
}

.emby-cluster-management :deep(.el-input__inner) {
  color: #606266;
  background: #fff;
}

.emby-cluster-management :deep(.el-textarea__inner) {
  color: #606266;
  background: #fff;
}
</style>
