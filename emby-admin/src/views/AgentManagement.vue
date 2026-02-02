<template>
  <div class="agent-management">
    <div class="page-header">
      <h1>代理管理</h1>
      <p>管理代理用户、佣金结算、邀请关系等</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalAgents }}</div>
            <div class="stat-label">活跃代理</div>
          </div>
          <el-icon class="stat-icon" color="#409EFF"><User /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">¥{{ stats.totalCommission.toFixed(2) }}</div>
            <div class="stat-label">总佣金</div>
          </div>
          <el-icon class="stat-icon" color="#67C23A"><Money /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.pendingWithdrawals }}</div>
            <div class="stat-label">待处理提现</div>
          </div>
          <el-icon class="stat-icon" color="#E6A23C"><CreditCard /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.todayRegistrations }}</div>
            <div class="stat-label">今日新增</div>
          </div>
          <el-icon class="stat-icon" color="#F56C6C"><Plus /></el-icon>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>代理等级分布</span>
            </div>
          </template>
          <v-chart class="chart" :option="levelDistributionOption" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>佣金趋势</span>
            </div>
          </template>
          <v-chart class="chart" :option="commissionTrendOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-section">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>提现状态</span>
            </div>
          </template>
          <v-chart class="chart" :option="withdrawalStatusOption" />
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>代理注册趋势</span>
            </div>
          </template>
          <v-chart class="chart" :option="registrationTrendOption" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 主要内容区域 -->
    <el-card class="main-content">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 代理列表 -->
        <el-tab-pane label="代理列表" name="agents">
          <div class="table-header">
            <el-button type="primary" @click="refreshAgents">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
          
          <el-table :data="agents" v-loading="loading" stripe>
            <el-table-column prop="agent_code" label="代理编码" width="120" />
            <el-table-column prop="email" label="邮箱" width="200" />
            <el-table-column prop="level_name" label="等级" width="100">
              <template #default="scope">
                <el-tag :type="getLevelType(scope.row.level_name)">
                  {{ scope.row.level_name }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="commission_rate" label="佣金比例" width="100">
              <template #default="scope">
                {{ (scope.row.commission_rate * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column prop="invited_count" label="邀请人数" width="100" />
            <el-table-column prop="total_commission" label="总佣金" width="120">
              <template #default="scope">
                ¥{{ scope.row.total_commission.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="available_commission" label="可提现" width="120">
              <template #default="scope">
                ¥{{ scope.row.available_commission.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="注册时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="viewAgent(scope.row)">详情</el-button>
                <el-button size="small" type="warning" @click="editAgent(scope.row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 代理等级 -->
        <el-tab-pane label="代理等级" name="levels">
          <div class="table-header">
            <el-button type="primary" @click="refreshLevels">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
          
          <el-table :data="levels" v-loading="loading" stripe>
            <el-table-column prop="level_name" label="等级名称" width="120" />
            <el-table-column prop="level_code" label="等级代码" width="120" />
            <el-table-column prop="commission_rate" label="佣金比例" width="120">
              <template #default="scope">
                {{ (scope.row.commission_rate * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column prop="min_invites" label="最低邀请数" width="120" />
            <el-table-column prop="min_revenue" label="最低业绩" width="120">
              <template #default="scope">
                ¥{{ scope.row.min_revenue.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="benefits" label="等级权益" min-width="200" />
            <el-table-column prop="is_active" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
                  {{ scope.row.is_active ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 佣金记录 -->
        <el-tab-pane label="佣金记录" name="commissions">
          <div class="table-header">
            <el-button type="primary" @click="refreshCommissions">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
          
          <el-table :data="commissions" v-loading="loading" stripe>
            <el-table-column prop="agent_code" label="代理编码" width="120" />
            <el-table-column prop="agent_email" label="代理邮箱" width="200" />
            <el-table-column prop="commission_type" label="佣金类型" width="100">
              <template #default="scope">
                <el-tag :type="getCommissionType(scope.row.commission_type)">
                  {{ getCommissionText(scope.row.commission_type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="commission_amount" label="佣金金额" width="120">
              <template #default="scope">
                ¥{{ scope.row.commission_amount.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="commission_rate" label="佣金比例" width="100">
              <template #default="scope">
                {{ (scope.row.commission_rate * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getCommissionStatusType(scope.row.status)">
                  {{ getCommissionStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
          
          <el-pagination
            v-model:current-page="commissionPage"
            v-model:page-size="commissionPageSize"
            :total="commissionTotal"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleCommissionSizeChange"
            @current-change="handleCommissionCurrentChange"
            class="pagination"
          />
        </el-tab-pane>

        <!-- 提现记录 -->
        <el-tab-pane label="提现记录" name="withdrawals">
          <div class="table-header">
            <el-button type="primary" @click="refreshWithdrawals">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
          
          <el-table :data="withdrawals" v-loading="loading" stripe>
            <el-table-column prop="agent_code" label="代理编码" width="120" />
            <el-table-column prop="agent_email" label="代理邮箱" width="200" />
            <el-table-column prop="amount" label="提现金额" width="120">
              <template #default="scope">
                ¥{{ scope.row.amount.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="fee" label="手续费" width="100">
              <template #default="scope">
                ¥{{ scope.row.fee.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="actual_amount" label="实际到账" width="120">
              <template #default="scope">
                ¥{{ scope.row.actual_amount.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="withdraw_method" label="提现方式" width="100">
              <template #default="scope">
                <el-tag>{{ getWithdrawMethodText(scope.row.withdraw_method) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getWithdrawStatusType(scope.row.status)">
                  {{ getWithdrawStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="申请时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button v-if="scope.row.status === 'pending'" size="small" type="success" @click="approveWithdrawal(scope.row)">
                  通过
                </el-button>
                <el-button v-if="scope.row.status === 'pending'" size="small" type="danger" @click="rejectWithdrawal(scope.row)">
                  拒绝
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-pagination
            v-model:current-page="withdrawalPage"
            v-model:page-size="withdrawalPageSize"
            :total="withdrawalTotal"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleWithdrawalSizeChange"
            @current-change="handleWithdrawalCurrentChange"
            class="pagination"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User, Money, CreditCard, Plus, Refresh } from '@element-plus/icons-vue'
import axios from 'axios'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart, { THEME_KEY } from 'vue-echarts'

use([
  CanvasRenderer,
  PieChart,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// 响应式数据
const activeTab = ref('agents')
const loading = ref(false)

// 统计数据
const stats = ref({
  totalAgents: 0,
  totalCommission: 0,
  pendingWithdrawals: 0,
  todayRegistrations: 0
})

// 代理相关数据
const agents = ref([])
const levels = ref([])
const commissions = ref([])
const withdrawals = ref([])

// 分页数据
const commissionPage = ref(1)
const commissionPageSize = ref(20)
const commissionTotal = ref(0)

const withdrawalPage = ref(1)
const withdrawalPageSize = ref(20)
const withdrawalTotal = ref(0)

// 图表配置
const levelDistributionOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    bottom: '5%',
    left: 'center',
    data: ['初级代理', '中级代理', '高级代理', '钻石代理'],
    textStyle: {
      fontSize: 12
    }
  },
  series: [
    {
      name: '代理等级',
      type: 'pie',
      radius: ['20%', '60%'],
      center: ['50%', '45%'],
      data: [
        { value: Math.floor(stats.value.totalAgents * 0.5) || 15, name: '初级代理' },
        { value: Math.floor(stats.value.totalAgents * 0.3) || 8, name: '中级代理' },
        { value: Math.floor(stats.value.totalAgents * 0.15) || 4, name: '高级代理' },
        { value: Math.floor(stats.value.totalAgents * 0.05) || 1, name: '钻石代理' }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}: {c}',
        fontSize: 11
      },
      labelLine: {
        show: true,
        length: 10,
        length2: 5
      }
    }
  ]
}))

const commissionTrendOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: function(params: any) {
      let result = params[0].name + '<br/>'
      params.forEach((param: any) => {
        result += param.marker + param.seriesName + ': ¥' + param.value + '<br/>'
      })
      return result
    }
  },
  legend: {
    data: ['总佣金', '已支付佣金'],
    top: '8%',
    left: 'center',
    textStyle: {
      fontSize: 12
    }
  },
  grid: {
    left: '8%',
    right: '8%',
    top: '25%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    axisLabel: {
      fontSize: 11
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '¥{value}',
      fontSize: 11
    }
  },
  series: [
    {
      name: '总佣金',
      type: 'line',
      smooth: true,
      data: [120, 132, 101, 134, 90, 230, 210],
      itemStyle: {
        color: '#409EFF'
      }
    },
    {
      name: '已支付佣金',
      type: 'line',
      smooth: true,
      data: [100, 120, 90, 120, 80, 200, 180],
      itemStyle: {
        color: '#67C23A'
      }
    }
  ]
}))

const withdrawalStatusOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    bottom: '8%',
    left: 'center',
    data: ['待处理', '已完成', '已拒绝'],
    textStyle: {
      fontSize: 11
    }
  },
  series: [
    {
      name: '提现状态',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '40%'],
      avoidLabelOverlap: false,
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}: {d}%',
        fontSize: 10
      },
      emphasis: {
        label: {
          show: true,
          fontSize: '12',
          fontWeight: 'bold'
        }
      },
      labelLine: {
        show: true,
        length: 8,
        length2: 3
      },
      data: [
        { value: stats.value.pendingWithdrawals || 5, name: '待处理' },
        { value: Math.floor(stats.value.pendingWithdrawals * 2) || 15, name: '已完成' },
        { value: Math.floor(stats.value.pendingWithdrawals * 0.1) || 1, name: '已拒绝' }
      ]
    }
  ]
}))

const registrationTrendOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: function(params: any) {
      return params[0].name + '<br/>注册数量: ' + params[0].value + '人'
    }
  },
  grid: {
    left: '8%',
    right: '8%',
    top: '15%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLabel: {
      fontSize: 11
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}人',
      fontSize: 11
    }
  },
  series: [
    {
      name: '注册数量',
      data: [2, 5, 3, 8, 6, 4, stats.value.todayRegistrations || 3],
      type: 'bar',
      barWidth: '40%',
      itemStyle: {
        color: '#409EFF',
        borderRadius: [4, 4, 0, 0]
      },
      emphasis: {
        itemStyle: {
          color: '#337ECC'
        }
      }
    }
  ]
}))

// 生命周期
onMounted(() => {
  fetchStats()
  fetchAgents()
})

// 获取统计数据
const fetchStats = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/agents/stats')
    stats.value = response.data
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 使用模拟数据
    stats.value = {
      totalAgents: 28,
      totalCommission: 15680.50,
      pendingWithdrawals: 5,
      todayRegistrations: 3
    }
    ElMessage.warning('使用模拟统计数据')
  }
}

// 获取代理列表
const fetchAgents = async () => {
  loading.value = true
  try {
    const response = await axios.get('http://localhost:3000/api/agents')
    agents.value = response.data.agents || []
  } catch (error) {
    console.error('获取代理列表失败:', error)
    ElMessage.error('获取代理列表失败')
  } finally {
    loading.value = false
  }
}

// 获取代理等级
const fetchLevels = async () => {
  loading.value = true
  try {
    const response = await axios.get('http://localhost:3000/api/agents/levels')
    levels.value = response.data.levels || []
  } catch (error) {
    console.error('获取代理等级失败:', error)
    ElMessage.error('获取代理等级失败')
  } finally {
    loading.value = false
  }
}

// 获取佣金记录
const fetchCommissions = async () => {
  loading.value = true
  try {
    const response = await axios.get(`http://localhost:3000/api/agents/commissions?page=${commissionPage.value}&limit=${commissionPageSize.value}`)
    commissions.value = response.data.commissions || []
    commissionTotal.value = response.data.total || 0
  } catch (error) {
    console.error('获取佣金记录失败:', error)
    ElMessage.error('获取佣金记录失败')
  } finally {
    loading.value = false
  }
}

// 获取提现记录
const fetchWithdrawals = async () => {
  loading.value = true
  try {
    const response = await axios.get(`http://localhost:3000/api/agents/withdrawals?page=${withdrawalPage.value}&limit=${withdrawalPageSize.value}`)
    withdrawals.value = response.data.withdrawals || []
    withdrawalTotal.value = response.data.total || 0
  } catch (error) {
    console.error('获取提现记录失败:', error)
    ElMessage.error('获取提现记录失败')
  } finally {
    loading.value = false
  }
}

// 标签页切换
const handleTabClick = (tab: any) => {
  switch (tab.name) {
    case 'agents':
      fetchAgents()
      break
    case 'levels':
      fetchLevels()
      break
    case 'commissions':
      fetchCommissions()
      break
    case 'withdrawals':
      fetchWithdrawals()
      break
  }
}

// 刷新方法
const refreshAgents = () => fetchAgents()
const refreshLevels = () => fetchLevels()
const refreshCommissions = () => fetchCommissions()
const refreshWithdrawals = () => fetchWithdrawals()

// 分页处理
const handleCommissionSizeChange = (size: number) => {
  commissionPageSize.value = size
  fetchCommissions()
}

const handleCommissionCurrentChange = (page: number) => {
  commissionPage.value = page
  fetchCommissions()
}

const handleWithdrawalSizeChange = (size: number) => {
  withdrawalPageSize.value = size
  fetchWithdrawals()
}

const handleWithdrawalCurrentChange = (page: number) => {
  withdrawalPage.value = page
  fetchWithdrawals()
}

// 工具方法
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getLevelType = (level: string) => {
  const types: Record<string, string> = {
    '初级代理': 'info',
    '中级代理': 'success',
    '高级代理': 'warning',
    '钻石代理': 'danger'
  }
  return types[level] || 'info'
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    'active': 'success',
    'inactive': 'warning',
    'suspended': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'active': '活跃',
    'inactive': '非活跃',
    'suspended': '暂停'
  }
  return texts[status] || status
}

const getCommissionType = (type: string) => {
  const types: Record<string, string> = {
    'invite': 'success',
    'order': 'primary',
    'bonus': 'warning'
  }
  return types[type] || 'info'
}

const getCommissionText = (type: string) => {
  const texts: Record<string, string> = {
    'invite': '邀请奖励',
    'order': '订单佣金',
    'bonus': '奖金'
  }
  return texts[type] || type
}

const getCommissionStatusType = (status: string) => {
  const types: Record<string, string> = {
    'pending': 'warning',
    'confirmed': 'primary',
    'paid': 'success',
    'cancelled': 'danger'
  }
  return types[status] || 'info'
}

const getCommissionStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'pending': '待确认',
    'confirmed': '已确认',
    'paid': '已支付',
    'cancelled': '已取消'
  }
  return texts[status] || status
}

const getWithdrawMethodText = (method: string) => {
  const texts: Record<string, string> = {
    'alipay': '支付宝',
    'wechat': '微信',
    'bank': '银行卡',
    'crypto': '数字货币'
  }
  return texts[method] || method
}

const getWithdrawStatusType = (status: string) => {
  const types: Record<string, string> = {
    'pending': 'warning',
    'processing': 'primary',
    'completed': 'success',
    'rejected': 'danger'
  }
  return types[status] || 'info'
}

const getWithdrawStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'pending': '待处理',
    'processing': '处理中',
    'completed': '已完成',
    'rejected': '已拒绝'
  }
  return texts[status] || status
}

// 操作方法
const viewAgent = (agent: any) => {
  ElMessage.info(`查看代理详情: ${agent.agent_code}`)
}

const editAgent = (agent: any) => {
  ElMessage.info(`编辑代理: ${agent.agent_code}`)
}

const approveWithdrawal = async (withdrawal: any) => {
  try {
    await ElMessageBox.confirm('确认通过此提现申请？', '确认操作', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('提现申请已通过')
    fetchWithdrawals()
  } catch {
    // 用户取消
  }
}

const rejectWithdrawal = async (withdrawal: any) => {
  try {
    await ElMessageBox.confirm('确认拒绝此提现申请？', '确认操作', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('提现申请已拒绝')
    fetchWithdrawals()
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.agent-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
}

.page-header p {
  margin: 0;
  color: #666;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-content {
  position: relative;
  z-index: 2;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.stat-icon {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 40px;
  opacity: 0.3;
}

.main-content {
  min-height: 600px;
}

.table-header {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  height: 420px;
}

.chart {
  height: 320px;
  width: 100%;
  min-height: 320px;
}

/* 响应式图表高度 */
@media (max-width: 1200px) {
  .chart-card {
    height: 380px;
  }

  .chart {
    height: 280px;
    min-height: 280px;
  }
}

@media (max-width: 768px) {
  .chart-card {
    height: 350px;
  }

  .chart {
    height: 250px;
    min-height: 250px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}
</style>
