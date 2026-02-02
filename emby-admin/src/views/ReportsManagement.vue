<template>
  <div class="reports-management">
    <el-card class="overview-card">
      <template #header>
        <div class="card-header">
          <span>报表与分析系统</span>
          <el-button type="primary" @click="showCreateReportDialog">创建报表</el-button>
        </div>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="报表定义" :value="overview.definitions || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="生成实例" :value="overview.instances || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="今日下载" :value="overview.downloads || 0">
            <template #suffix>次</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="缓存命中率" :value="overview.cacheHitRate || 0">
            <template #suffix>%</template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-tabs v-model="activeTab" class="reports-tabs">
      <!-- 报表定义 -->
      <el-tab-pane label="报表定义" name="definitions">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>报表定义管理</span>
              <div>
                <el-select v-model="definitionFilters.report_type" placeholder="报表类型" clearable>
                  <el-option label="财务报表" value="financial"></el-option>
                  <el-option label="用户报表" value="user"></el-option>
                  <el-option label="服务器报表" value="server"></el-option>
                  <el-option label="代理报表" value="agent"></el-option>
                  <el-option label="系统报表" value="system"></el-option>
                </el-select>
                <el-button @click="fetchDefinitions">筛选</el-button>
              </div>
            </div>
          </template>

          <el-table :data="definitions" style="width: 100%">
            <el-table-column prop="name" label="报表名称" min-width="200"></el-table-column>
            <el-table-column prop="report_type" label="类型" width="120">
              <template #default="scope">
                <el-tag>{{ getReportTypeLabel(scope.row.report_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120"></el-table-column>
            <el-table-column prop="is_public" label="公开" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_public ? 'success' : 'info'">
                  {{ scope.row.is_public ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250">
              <template #default="scope">
                <el-button size="small" @click="viewDefinition(scope.row)">查看</el-button>
                <el-button size="small" @click="editDefinition(scope.row)">编辑</el-button>
                <el-button size="small" type="primary" @click="generateReport(scope.row)">生成</el-button>
                <el-button size="small" type="danger" @click="deleteDefinition(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 报表实例 -->
      <el-tab-pane label="报表实例" name="instances">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>报表实例管理</span>
              <div>
                <el-select v-model="instanceFilters.status" placeholder="状态" clearable>
                  <el-option label="待处理" value="pending"></el-option>
                  <el-option label="生成中" value="generating"></el-option>
                  <el-option label="已完成" value="completed"></el-option>
                  <el-option label="失败" value="failed"></el-option>
                </el-select>
                <el-button @click="fetchInstances">筛选</el-button>
              </div>
            </div>
          </template>

          <el-table :data="instances" style="width: 100%">
            <el-table-column prop="name" label="报表名称" min-width="200"></el-table-column>
            <el-table-column prop="definition.report_type" label="类型" width="120">
              <template #default="scope">
                <el-tag>{{ getReportTypeLabel(scope.row.definition?.report_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="file_format" label="格式" width="80">
              <template #default="scope">
                <el-tag type="info">{{ scope.row.file_format?.toUpperCase() }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="file_size" label="文件大小" width="100">
              <template #default="scope">
                {{ formatFileSize(scope.row.file_size) }}
              </template>
            </el-table-column>
            <el-table-column prop="download_count" label="下载次数" width="100"></el-table-column>
            <el-table-column prop="created_at" label="生成时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button 
                  v-if="scope.row.status === 'completed'"
                  size="small" 
                  type="primary" 
                  @click="downloadReport(scope.row)"
                >
                  下载
                </el-button>
                <el-button size="small" @click="viewInstance(scope.row)">详情</el-button>
                <el-button size="small" type="danger" @click="deleteInstance(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="instancePage"
            v-model:page-size="instancePageSize"
            :total="instanceTotal"
            @current-change="fetchInstances"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 快速报表 -->
      <el-tab-pane label="快速报表" name="quick">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>用户增长报表</span>
              </template>
              <el-form :model="quickReportForm" label-width="100px">
                <el-form-item label="开始日期">
                  <el-date-picker v-model="quickReportForm.startDate" type="date" />
                </el-form-item>
                <el-form-item label="结束日期">
                  <el-date-picker v-model="quickReportForm.endDate" type="date" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="generateUserGrowthReport">生成报表</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>收入统计报表</span>
              </template>
              <el-form :model="quickReportForm" label-width="100px">
                <el-form-item label="开始日期">
                  <el-date-picker v-model="quickReportForm.startDate" type="date" />
                </el-form-item>
                <el-form-item label="结束日期">
                  <el-date-picker v-model="quickReportForm.endDate" type="date" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="generateRevenueReport">生成报表</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>服务器性能报表</span>
              </template>
              <el-form :model="quickReportForm" label-width="100px">
                <el-form-item label="开始日期">
                  <el-date-picker v-model="quickReportForm.startDate" type="date" />
                </el-form-item>
                <el-form-item label="结束日期">
                  <el-date-picker v-model="quickReportForm.endDate" type="date" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="generateServerReport">生成报表</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>代理佣金报表</span>
              </template>
              <el-form :model="quickReportForm" label-width="100px">
                <el-form-item label="开始日期">
                  <el-date-picker v-model="quickReportForm.startDate" type="date" />
                </el-form-item>
                <el-form-item label="结束日期">
                  <el-date-picker v-model="quickReportForm.endDate" type="date" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="generateAgentReport">生成报表</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- 数据可视化 -->
      <el-tab-pane label="数据可视化" name="charts">
        <el-card>
          <template #header>
            <span>数据可视化图表</span>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="chart-container">
                <h4>用户增长趋势</h4>
                <div id="userGrowthChart" style="height: 300px;"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-container">
                <h4>收入趋势</h4>
                <div id="revenueChart" style="height: 300px;"></div>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20" style="margin-top: 20px;">
            <el-col :span="12">
              <div class="chart-container">
                <h4>套餐收入分布</h4>
                <div id="planRevenueChart" style="height: 300px;"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-container">
                <h4>服务器负载</h4>
                <div id="serverLoadChart" style="height: 300px;"></div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建报表对话框 -->
    <el-dialog v-model="createReportDialogVisible" title="创建报表定义" width="600px">
      <el-form :model="reportForm" label-width="120px">
        <el-form-item label="报表名称" required>
          <el-input v-model="reportForm.name" placeholder="请输入报表名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="reportForm.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="报表类型" required>
          <el-select v-model="reportForm.report_type" placeholder="选择类型">
            <el-option label="财务报表" value="financial"></el-option>
            <el-option label="用户报表" value="user"></el-option>
            <el-option label="服务器报表" value="server"></el-option>
            <el-option label="代理报表" value="agent"></el-option>
            <el-option label="系统报表" value="system"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="reportForm.category" placeholder="报表分类" />
        </el-form-item>
        <el-form-item label="查询模板" required>
          <el-input v-model="reportForm.query_template" type="textarea" rows="5" placeholder="SQL查询模板" />
        </el-form-item>
        <el-form-item label="是否公开">
          <el-switch v-model="reportForm.is_public" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createReportDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createReportDefinition">创建</el-button>
      </template>
    </el-dialog>

    <!-- 生成报表对话框 -->
    <el-dialog v-model="generateDialogVisible" title="生成报表" width="500px">
      <el-form :model="generateForm" label-width="120px">
        <el-form-item label="报表名称">
          <span>{{ selectedDefinition?.name }}</span>
        </el-form-item>
        <el-form-item label="输出格式">
          <el-select v-model="generateForm.format">
            <el-option label="JSON" value="json"></el-option>
            <el-option label="Excel" value="excel"></el-option>
            <el-option label="CSV" value="csv"></el-option>
            <el-option label="PDF" value="pdf"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期" v-if="needsDateRange">
          <el-date-picker v-model="generateForm.start_date" type="date" />
        </el-form-item>
        <el-form-item label="结束日期" v-if="needsDateRange">
          <el-date-picker v-model="generateForm.end_date" type="date" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="generateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmGenerateReport">生成</el-button>
      </template>
    </el-dialog>

    <!-- 查看报表定义对话框 -->
    <el-dialog v-model="viewDialogVisible" title="查看报表定义" width="800px">
      <div v-if="selectedDefinition" class="definition-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="报表名称">{{ selectedDefinition.name }}</el-descriptions-item>
          <el-descriptions-item label="报表类型">{{ getReportTypeLabel(selectedDefinition.report_type) }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ selectedDefinition.category || '无' }}</el-descriptions-item>
          <el-descriptions-item label="是否公开">{{ selectedDefinition.is_public ? '是' : '否' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDate(selectedDefinition.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ selectedDefinition.description || '无描述' }}</el-descriptions-item>
        </el-descriptions>

        <div style="margin-top: 20px;">
          <h4>查询模板</h4>
          <el-input
            v-model="selectedDefinition.query_template"
            type="textarea"
            :rows="8"
            readonly
            style="font-family: 'Courier New', monospace;"
          />
        </div>

        <div v-if="selectedDefinition.parameters" style="margin-top: 20px;">
          <h4>参数配置</h4>
          <pre style="background: #f5f5f5; padding: 10px; border-radius: 4px;">{{ JSON.stringify(selectedDefinition.parameters, null, 2) }}</pre>
        </div>
      </div>

      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editDefinition(selectedDefinition)">编辑</el-button>
        <el-button type="success" @click="generateReport(selectedDefinition)">生成报表</el-button>
      </template>
    </el-dialog>

    <!-- 编辑报表定义对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑报表定义" width="800px">
      <el-form :model="editForm" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报表名称" required>
              <el-input v-model="editForm.name" placeholder="请输入报表名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报表类型" required>
              <el-select v-model="editForm.report_type" placeholder="选择类型" style="width: 100%;">
                <el-option label="财务报表" value="financial"></el-option>
                <el-option label="用户报表" value="user"></el-option>
                <el-option label="服务器报表" value="server"></el-option>
                <el-option label="代理报表" value="agent"></el-option>
                <el-option label="系统报表" value="system"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类">
              <el-input v-model="editForm.category" placeholder="请输入分类" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否公开">
              <el-switch v-model="editForm.is_public" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="描述">
          <el-input v-model="editForm.description" type="textarea" rows="3" />
        </el-form-item>

        <el-form-item label="查询模板" required>
          <el-input
            v-model="editForm.query_template"
            type="textarea"
            rows="8"
            placeholder="请输入SQL查询模板，使用?作为参数占位符"
            style="font-family: 'Courier New', monospace;"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditDefinition">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看报表实例详情对话框 -->
    <el-dialog v-model="viewInstanceDialogVisible" title="报表实例详情" width="800px">
      <div v-if="selectedInstance" class="instance-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="实例名称">{{ selectedInstance.name }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(selectedInstance.status)">
              {{ getStatusLabel(selectedInstance.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="文件格式">{{ selectedInstance.file_format?.toUpperCase() || 'JSON' }}</el-descriptions-item>
          <el-descriptions-item label="文件大小">{{ formatFileSize(selectedInstance.file_size) }}</el-descriptions-item>
          <el-descriptions-item label="生成时间">{{ formatDate(selectedInstance.generated_at) }}</el-descriptions-item>
          <el-descriptions-item label="过期时间">{{ formatDate(selectedInstance.expires_at) }}</el-descriptions-item>
          <el-descriptions-item label="生成者">用户 {{ selectedInstance.generated_by }}</el-descriptions-item>
          <el-descriptions-item label="定义ID">{{ selectedInstance.definition_id }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedInstance.parameters" style="margin-top: 20px;">
          <h4>生成参数</h4>
          <pre style="background: #f5f5f5; padding: 10px; border-radius: 4px;">{{ JSON.stringify(selectedInstance.parameters, null, 2) }}</pre>
        </div>

        <div v-if="selectedInstance.error_message" style="margin-top: 20px;">
          <h4>错误信息</h4>
          <el-alert :title="selectedInstance.error_message" type="error" show-icon />
        </div>

        <div v-if="selectedInstance.file_path" style="margin-top: 20px;">
          <h4>文件信息</h4>
          <p><strong>文件路径：</strong>{{ selectedInstance.file_path }}</p>
          <el-button type="primary" size="small" @click="downloadReport(selectedInstance)">
            <el-icon><Download /></el-icon>
            下载报表
          </el-button>
        </div>
      </div>

      <template #footer>
        <el-button @click="viewInstanceDialogVisible = false">关闭</el-button>
        <el-button v-if="selectedInstance?.status === 'completed'" type="primary" @click="downloadReport(selectedInstance)">
          下载报表
        </el-button>
        <el-button v-if="selectedInstance?.status === 'failed'" type="warning" @click="regenerateReport(selectedInstance)">
          重新生成
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const activeTab = ref('definitions')
const overview = ref({})

// 报表定义相关
const definitions = ref([])
const definitionFilters = reactive({
  report_type: ''
})

// 报表实例相关
const instances = ref([])
const instancePage = ref(1)
const instancePageSize = ref(20)
const instanceTotal = ref(0)
const instanceFilters = reactive({
  status: ''
})

// 快速报表
const quickReportForm = reactive({
  startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  endDate: new Date()
})

// 对话框
const createReportDialogVisible = ref(false)
const generateDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const editDialogVisible = ref(false)
const viewInstanceDialogVisible = ref(false)
const selectedDefinition = ref(null)
const selectedInstance = ref(null)
const isEditing = ref(false)

// 表单
const reportForm = reactive({
  name: '',
  description: '',
  report_type: '',
  category: '',
  query_template: '',
  is_public: false
})

const generateForm = reactive({
  format: 'json',
  start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  end_date: new Date()
})

const editForm = reactive({
  id: null,
  name: '',
  description: '',
  report_type: '',
  category: '',
  query_template: '',
  is_public: false
})

// 计算属性
const needsDateRange = computed(() => {
  return selectedDefinition.value?.parameters && 
         (selectedDefinition.value.parameters.start_date || selectedDefinition.value.parameters.end_date)
})

// 生命周期
onMounted(() => {
  fetchOverview()
  fetchDefinitions()
  fetchInstances()
  initCharts()
})

// 本地存储工具函数
const getStorageKey = (key: string) => `emby_reports_${key}`

const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(getStorageKey(key), JSON.stringify(data))
  } catch (error) {
    console.error('保存数据失败:', error)
  }
}

const getFromStorage = (key: string, defaultValue: any = null) => {
  try {
    const data = localStorage.getItem(getStorageKey(key))
    return data ? JSON.parse(data) : defaultValue
  } catch (error) {
    console.error('读取数据失败:', error)
    return defaultValue
  }
}

// 生成唯一ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 方法
const fetchOverview = async () => {
  try {
    const definitions = getFromStorage('definitions', [])
    const instances = getFromStorage('instances', [])

    const successInstances = instances.filter(i => i.status === 'completed')
    const totalTime = instances.reduce((sum, i) => sum + (i.generation_time || 0), 0)

    overview.value = {
      total_definitions: definitions.length,
      total_instances: instances.length,
      success_rate: instances.length > 0 ? (successInstances.length / instances.length * 100).toFixed(1) : 0,
      avg_generation_time: instances.length > 0 ? (totalTime / instances.length).toFixed(1) : 0
    }
  } catch (error) {
    ElMessage.error('获取概览数据失败')
  }
}

const fetchDefinitions = async () => {
  try {
    // 从本地存储获取数据
    let storedDefinitions = getFromStorage('definitions', [])

    // 如果没有数据，初始化默认数据
    if (storedDefinitions.length === 0) {
      storedDefinitions = [
        {
          id: generateId(),
          name: '用户增长报表',
          description: '分析用户注册和活跃度趋势',
          report_type: 'user',
          category: 'growth',
          query_template: 'SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE created_at BETWEEN ? AND ? GROUP BY DATE(created_at)',
          is_public: true,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true,
          parameters: [
            { name: 'start_date', type: 'date', required: true },
            { name: 'end_date', type: 'date', required: true }
          ]
        },
        {
          id: generateId(),
          name: '收入分析报表',
          description: '统计各类收入来源和趋势',
          report_type: 'financial',
          category: 'revenue',
          query_template: 'SELECT DATE(created_at) as date, SUM(amount) as revenue FROM payments WHERE status = "completed" AND created_at BETWEEN ? AND ? GROUP BY DATE(created_at)',
          is_public: false,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true,
          parameters: [
            { name: 'start_date', type: 'date', required: true },
            { name: 'end_date', type: 'date', required: true }
          ]
        },
        {
          id: generateId(),
          name: '服务器性能报表',
          description: '监控服务器CPU、内存、磁盘使用情况',
          report_type: 'server',
          category: 'performance',
          query_template: 'SELECT timestamp, cpu_usage, memory_usage, disk_usage FROM server_metrics WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp',
          is_public: true,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true,
          parameters: [
            { name: 'start_date', type: 'date', required: true },
            { name: 'end_date', type: 'date', required: true }
          ]
        },
        {
          id: generateId(),
          name: '代理佣金报表',
          description: '统计代理商佣金收入和分布',
          report_type: 'agent',
          category: 'commission',
          query_template: 'SELECT agent_id, SUM(commission_amount) as total_commission FROM commissions WHERE created_at BETWEEN ? AND ? GROUP BY agent_id',
          is_public: false,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true,
          parameters: [
            { name: 'start_date', type: 'date', required: true },
            { name: 'end_date', type: 'date', required: true }
          ]
        }
      ]
      saveToStorage('definitions', storedDefinitions)
    }

    definitions.value = storedDefinitions
  } catch (error) {
    ElMessage.error('获取报表定义失败')
  }
}

const fetchInstances = async () => {
  try {
    // 从本地存储获取数据
    let storedInstances = getFromStorage('instances', [])

    // 如果没有数据，初始化默认数据
    if (storedInstances.length === 0) {
      storedInstances = [
        {
          id: generateId(),
          name: '用户增长报表_' + new Date().toISOString().split('T')[0],
          definition_id: 1,
          status: 'completed',
          file_format: 'excel',
          file_path: '/reports/user_growth_' + new Date().toISOString().split('T')[0] + '.xlsx',
          file_size: 245760,
          generated_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          generated_by: 1,
          parameters: { start_date: '2024-12-01', end_date: '2024-12-31' },
          generation_time: 2.5
        },
        {
          id: generateId(),
          name: '收入分析报表_' + new Date().toISOString().split('T')[0],
          definition_id: 2,
          status: 'completed',
          file_format: 'pdf',
          file_path: '/reports/revenue_analysis_' + new Date().toISOString().split('T')[0] + '.pdf',
          file_size: 189432,
          generated_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          generated_by: 1,
          parameters: { start_date: '2024-12-01', end_date: '2024-12-31' },
          generation_time: 3.2
        },
        {
          id: generateId(),
          name: '服务器性能报表_' + new Date().toISOString().split('T')[0],
          definition_id: 3,
          status: 'completed',
          file_format: 'csv',
          file_path: '/reports/server_performance_' + new Date().toISOString().split('T')[0] + '.csv',
          file_size: 156432,
          generated_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          generated_by: 1,
          parameters: { start_date: '2024-12-25', end_date: '2025-01-05' },
          generation_time: 1.8
        },
        {
          id: generateId(),
          name: '代理佣金报表_' + new Date().toISOString().split('T')[0],
          definition_id: 4,
          status: 'completed',
          file_format: 'json',
          file_path: '/reports/commission_' + new Date().toISOString().split('T')[0] + '.json',
          file_size: 98765,
          generated_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          generated_by: 1,
          parameters: { start_date: '2024-12-01', end_date: '2024-12-31' },
          generation_time: 2.1
        }
      ]
      saveToStorage('instances', storedInstances)
    }

    instances.value = storedInstances
    instanceTotal.value = storedInstances.length
  } catch (error) {
    ElMessage.error('获取报表实例失败')
  }
}

const showCreateReportDialog = () => {
  createReportDialogVisible.value = true
}

const createReportDefinition = async () => {
  // 表单验证
  if (!reportForm.name.trim()) {
    ElMessage.warning('请输入报表名称')
    return
  }
  if (!reportForm.report_type) {
    ElMessage.warning('请选择报表类型')
    return
  }
  if (!reportForm.query_template.trim()) {
    ElMessage.warning('请输入查询模板')
    return
  }

  try {
    // 创建新的报表定义
    const newDefinition = {
      id: generateId(),
      name: reportForm.name,
      description: reportForm.description,
      report_type: reportForm.report_type,
      category: reportForm.category,
      query_template: reportForm.query_template,
      is_public: reportForm.is_public,
      created_at: new Date().toISOString(),
      created_by: 1,
      is_active: true,
      parameters: [
        { name: 'start_date', type: 'date', required: true },
        { name: 'end_date', type: 'date', required: true }
      ]
    }

    // 获取现有定义并添加新定义
    const existingDefinitions = getFromStorage('definitions', [])
    existingDefinitions.unshift(newDefinition)
    saveToStorage('definitions', existingDefinitions)

    // 更新界面
    definitions.value = existingDefinitions

    ElMessage.success('报表定义创建成功')
    createReportDialogVisible.value = false

    // 重置表单
    Object.assign(reportForm, {
      name: '',
      description: '',
      report_type: '',
      category: '',
      query_template: '',
      is_public: false
    })

    // 刷新概览数据
    fetchOverview()
  } catch (error) {
    ElMessage.error('创建报表定义失败')
  }
}

const generateReport = (definition: any) => {
  selectedDefinition.value = definition
  generateDialogVisible.value = true
}

const confirmGenerateReport = async () => {
  try {
    // 验证必填参数
    if (needsDateRange.value) {
      if (!generateForm.start_date) {
        ElMessage.warning('请选择开始日期')
        return
      }
      if (!generateForm.end_date) {
        ElMessage.warning('请选择结束日期')
        return
      }
      if (new Date(generateForm.start_date) > new Date(generateForm.end_date)) {
        ElMessage.warning('开始日期不能晚于结束日期')
        return
      }
    }

    const parameters = {}
    if (needsDateRange.value) {
      parameters.start_date = generateForm.start_date
      parameters.end_date = generateForm.end_date
    }

    // 创建新的报表实例
    const newInstance = {
      id: generateId(),
      name: `${selectedDefinition.value.name}_${new Date().toISOString().split('T')[0]}`,
      definition_id: selectedDefinition.value.id,
      status: 'generating',
      file_format: generateForm.format,
      file_path: null,
      file_size: null,
      generated_at: new Date().toISOString(),
      expires_at: null,
      generated_by: 1,
      parameters,
      generation_time: null
    }

    // 保存到localStorage
    const existingInstances = getFromStorage('instances', [])
    existingInstances.unshift(newInstance)
    saveToStorage('instances', existingInstances)

    // 更新界面
    instances.value = existingInstances
    instanceTotal.value = existingInstances.length

    ElMessage.success('报表生成任务已启动')
    generateDialogVisible.value = false

    // 模拟生成过程
    setTimeout(() => {
      // 更新实例状态为完成
      const updatedInstances = getFromStorage('instances', [])
      const instanceIndex = updatedInstances.findIndex(i => i.id === newInstance.id)
      if (instanceIndex !== -1) {
        updatedInstances[instanceIndex] = {
          ...updatedInstances[instanceIndex],
          status: 'completed',
          file_path: `/reports/${selectedDefinition.value.name.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.${generateForm.format}`,
          file_size: Math.floor(Math.random() * 500000) + 100000, // 随机文件大小
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          generation_time: (Math.random() * 3 + 1).toFixed(1) // 1-4秒的生成时间
        }
        saveToStorage('instances', updatedInstances)
        instances.value = updatedInstances

        ElMessage.success(`报表 "${newInstance.name}" 生成完成`)
        fetchOverview() // 刷新概览数据
      }
    }, 3000) // 3秒后完成生成

  } catch (error) {
    ElMessage.error('启动报表生成失败')
  }
}



// 快速报表生成
const generateUserGrowthReport = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/reports/user-growth', {
      params: {
        start_date: quickReportForm.startDate,
        end_date: quickReportForm.endDate
      }
    })
    ElMessage.success('用户增长报表生成成功')
    console.log('用户增长数据:', response.data)
  } catch (error) {
    ElMessage.error('生成用户增长报表失败')
  }
}

const generateRevenueReport = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/reports/revenue', {
      params: {
        start_date: quickReportForm.startDate,
        end_date: quickReportForm.endDate
      }
    })
    ElMessage.success('收入报表生成成功')
    console.log('收入数据:', response.data)
  } catch (error) {
    ElMessage.error('生成收入报表失败')
  }
}

const generateServerReport = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/reports/server-performance', {
      params: {
        start_date: quickReportForm.startDate,
        end_date: quickReportForm.endDate
      }
    })
    ElMessage.success('服务器性能报表生成成功')
    console.log('服务器性能数据:', response.data)
  } catch (error) {
    ElMessage.error('生成服务器性能报表失败')
  }
}

const generateAgentReport = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/reports/agent-commission', {
      params: {
        start_date: quickReportForm.startDate,
        end_date: quickReportForm.endDate
      }
    })
    ElMessage.success('代理佣金报表生成成功')
    console.log('代理佣金数据:', response.data)
  } catch (error) {
    ElMessage.error('生成代理佣金报表失败')
  }
}

// 图表初始化
const initCharts = () => {
  // 这里应该初始化ECharts图表
  // 由于没有引入ECharts，暂时跳过
  console.log('初始化图表...')
}

// 工具方法
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const formatFileSize = (bytes: number) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getReportTypeLabel = (type: string) => {
  const labels = {
    'financial': '财务报表',
    'user': '用户报表',
    'server': '服务器报表',
    'agent': '代理报表',
    'system': '系统报表'
  }
  return labels[type] || type
}

const getStatusType = (status: string) => {
  const types = {
    'pending': 'warning',
    'generating': 'info',
    'completed': 'success',
    'failed': 'danger'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels = {
    'pending': '等待中',
    'generating': '生成中',
    'completed': '已完成',
    'failed': '失败'
  }
  return labels[status] || status
}

const downloadReport = async (instance: any) => {
  try {
    if (!instance.file_path) {
      ElMessage.warning('报表文件不存在')
      return
    }

    // 模拟下载
    ElMessage.info('正在准备下载...')

    // 这里应该调用实际的下载API
    // const response = await axios.get(`http://localhost:3000/api/reports/instances/${instance.id}/download`, {
    //   responseType: 'blob'
    // })

    // 模拟下载成功
    setTimeout(() => {
      ElMessage.success(`报表 "${instance.name}" 下载成功`)
    }, 1500)

  } catch (error) {
    ElMessage.error('下载报表失败: ' + (error.response?.data?.message || error.message))
  }
}

const regenerateReport = async (instance: any) => {
  try {
    await ElMessageBox.confirm('确定要重新生成这个报表吗？', '确认操作')

    // 模拟重新生成
    ElMessage.info('正在重新生成报表...')

    // 更新状态
    instance.status = 'generating'
    instance.error_message = null

    // 模拟生成过程
    setTimeout(() => {
      instance.status = 'completed'
      instance.generated_at = new Date().toISOString()
      instance.file_path = `/reports/${instance.name}_${Date.now()}.${instance.file_format}`
      instance.file_size = Math.floor(Math.random() * 1000000) + 100000
      ElMessage.success('报表重新生成成功')
    }, 3000)

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('重新生成报表失败')
    }
  }
}



// 事件处理
const viewDefinition = (definition: any) => {
  selectedDefinition.value = definition
  viewDialogVisible.value = true
}

const editDefinition = (definition: any) => {
  selectedDefinition.value = definition
  isEditing.value = true

  // 填充编辑表单
  Object.assign(editForm, {
    id: definition.id,
    name: definition.name,
    description: definition.description || '',
    report_type: definition.report_type,
    category: definition.category || '',
    query_template: definition.query_template || '',
    is_public: definition.is_public || false
  })

  editDialogVisible.value = true
}

const saveEditDefinition = async () => {
  // 表单验证
  if (!editForm.name.trim()) {
    ElMessage.warning('请输入报表名称')
    return
  }
  if (!editForm.report_type) {
    ElMessage.warning('请选择报表类型')
    return
  }

  try {
    // 更新本地存储数据
    const existingDefinitions = getFromStorage('definitions', [])
    const index = existingDefinitions.findIndex(d => d.id === editForm.id)

    if (index !== -1) {
      // 更新现有定义
      existingDefinitions[index] = {
        ...existingDefinitions[index],
        name: editForm.name,
        description: editForm.description,
        report_type: editForm.report_type,
        category: editForm.category,
        query_template: editForm.query_template,
        is_public: editForm.is_public,
        updated_at: new Date().toISOString()
      }

      // 保存到localStorage
      saveToStorage('definitions', existingDefinitions)

      // 更新界面
      definitions.value = existingDefinitions

      ElMessage.success('报表定义更新成功')
    } else {
      ElMessage.error('找不到要更新的报表定义')
    }

    editDialogVisible.value = false
    isEditing.value = false
  } catch (error) {
    ElMessage.error('更新报表定义失败')
  }
}

const deleteDefinition = async (definition: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个报表定义吗？', '确认操作')

    // 从本地存储删除
    const existingDefinitions = getFromStorage('definitions', [])
    const filteredDefinitions = existingDefinitions.filter(d => d.id !== definition.id)
    saveToStorage('definitions', filteredDefinitions)

    // 同时删除相关的报表实例
    const existingInstances = getFromStorage('instances', [])
    const filteredInstances = existingInstances.filter(i => i.definition_id !== definition.id)
    saveToStorage('instances', filteredInstances)

    // 更新界面
    definitions.value = filteredDefinitions
    instances.value = filteredInstances
    instanceTotal.value = filteredInstances.length

    ElMessage.success('报表定义删除成功')
    fetchOverview() // 刷新概览数据
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除报表定义失败')
    }
  }
}

const viewInstance = (instance: any) => {
  selectedInstance.value = instance
  viewInstanceDialogVisible.value = true
}

const deleteInstance = async (instance: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个报表实例吗？', '确认操作')

    // 从本地存储删除
    const existingInstances = getFromStorage('instances', [])
    const filteredInstances = existingInstances.filter(i => i.id !== instance.id)
    saveToStorage('instances', filteredInstances)

    // 更新界面
    instances.value = filteredInstances
    instanceTotal.value = filteredInstances.length

    ElMessage.success('报表实例删除成功')
    fetchOverview() // 刷新概览数据
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除报表实例失败')
    }
  }
}
</script>

<style scoped>
.reports-management {
  padding: 20px;
}

.overview-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reports-tabs {
  margin-top: 20px;
}

.chart-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 20px;
}

.chart-container h4 {
  margin: 0 0 15px 0;
  color: #303133;
}
</style>
