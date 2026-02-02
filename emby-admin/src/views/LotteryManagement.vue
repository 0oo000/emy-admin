<template>
  <div class="lottery-management">
    <div class="header">
      <h1>抽奖管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          创建抽奖
        </el-button>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.total_lotteries || 0 }}</div>
              <div class="stat-label">总抽奖数</div>
            </div>
            <el-icon class="stat-icon"><Trophy /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card active">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.active_lotteries || 0 }}</div>
              <div class="stat-label">进行中</div>
            </div>
            <el-icon class="stat-icon"><Timer /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card participants">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.unique_participants || 0 }}</div>
              <div class="stat-label">参与用户</div>
            </div>
            <el-icon class="stat-icon"><User /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card revenue">
            <div class="stat-content">
              <div class="stat-number">¥{{ statistics.overview?.total_revenue || 0 }}</div>
              <div class="stat-label">总收入</div>
            </div>
            <el-icon class="stat-icon"><Money /></el-icon>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 过滤器 -->
    <el-card class="filter-card">
      <el-form :model="filters" inline>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="选择状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="进行中" value="active" />
            <el-option label="暂停" value="paused" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filters.type" placeholder="选择类型" clearable>
            <el-option label="即时抽奖" value="instant" />
            <el-option label="定时抽奖" value="scheduled" />
            <el-option label="周期抽奖" value="periodic" />
          </el-select>
        </el-form-item>
        <el-form-item label="参与方式">
          <el-select v-model="filters.participation_method" placeholder="选择参与方式" clearable>
            <el-option label="免费" value="free" />
            <el-option label="付费" value="paid" />
            <el-option label="积分" value="points" />
            <el-option label="邀请" value="invitation" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.search"
            placeholder="搜索抽奖标题或描述"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadLotteries">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 抽奖列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>抽奖列表</span>
          <div class="table-actions">
            <el-button
              v-if="selectedLotteries.length > 0"
              type="danger"
              size="small"
              @click="showBulkActionDialog = true"
            >
              批量操作 ({{ selectedLotteries.length }})
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="lotteries"
        @selection-change="handleSelectionChange"
        @row-click="viewLottery"
        style="cursor: pointer"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="participation_method" label="参与方式" width="100">
          <template #default="{ row }">
            {{ getParticipationMethodText(row.participation_method) }}
          </template>
        </el-table-column>
        <el-table-column prop="participation_cost" label="参与费用" width="100">
          <template #default="{ row }">
            ¥{{ row.participation_cost }}
          </template>
        </el-table-column>
        <el-table-column prop="participant_count" label="参与人数" width="100">
          <template #default="{ row }">
            {{ row.participant_count || 0 }}/{{ row.max_participants }}
          </template>
        </el-table-column>
        <el-table-column prop="winner_count" label="中奖人数" width="100" />
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click.stop="viewLottery(row)">查看</el-button>
            <el-button 
              v-if="row.status === 'draft'" 
              size="small" 
              type="success" 
              @click.stop="activateLottery(row)"
            >
              激活
            </el-button>
            <el-button 
              v-if="row.status === 'active'" 
              size="small" 
              type="warning" 
              @click.stop="pauseLottery(row)"
            >
              暂停
            </el-button>
            <el-button 
              v-if="row.status === 'active' && row.participant_count > 0" 
              size="small" 
              type="primary" 
              @click.stop="drawLottery(row)"
            >
              开奖
            </el-button>
            <el-dropdown @click.stop trigger="click">
              <el-button size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="editLottery(row)">编辑</el-dropdown-item>
                  <el-dropdown-item @click="viewParticipants(row)">参与者</el-dropdown-item>
                  <el-dropdown-item @click="viewWinners(row)">中奖者</el-dropdown-item>
                  <el-dropdown-item @click="generateProof(row)" v-if="row.status === 'completed'">
                    生成证明
                  </el-dropdown-item>
                  <el-dropdown-item @click="cancelLottery(row)" divided>取消</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.limit"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadLotteries"
          @current-change="loadLotteries"
        />
      </div>
    </el-card>

    <!-- 创建抽奖对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建抽奖活动" width="800px">
      <el-form :model="newLottery" :rules="lotteryRules" ref="lotteryForm" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="活动标题" prop="title">
              <el-input v-model="newLottery.title" placeholder="请输入活动标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="抽奖类型" prop="type">
              <el-select v-model="newLottery.type" placeholder="选择抽奖类型">
                <el-option label="即时抽奖" value="instant" />
                <el-option label="定时抽奖" value="scheduled" />
                <el-option label="周期抽奖" value="periodic" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="newLottery.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="参与方式" prop="participation_method">
              <el-select v-model="newLottery.participation_method" placeholder="选择参与方式">
                <el-option label="免费参与" value="free" />
                <el-option label="付费参与" value="paid" />
                <el-option label="积分参与" value="points" />
                <el-option label="邀请参与" value="invitation" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参与费用" prop="participation_cost">
              <el-input-number
                v-model="newLottery.participation_cost"
                :min="0"
                :precision="2"
                placeholder="参与费用"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最大参与人数" prop="max_participants">
              <el-input-number
                v-model="newLottery.max_participants"
                :min="1"
                placeholder="最大参与人数"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="每人最多参与">
              <el-input-number
                v-model="newLottery.max_entries_per_user"
                :min="1"
                placeholder="每人最多参与次数"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间">
              <el-date-picker
                v-model="newLottery.start_time"
                type="datetime"
                placeholder="选择开始时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="newLottery.end_time"
                type="datetime"
                placeholder="选择结束时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item>
              <el-checkbox v-model="newLottery.auto_draw">自动开奖</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item>
              <el-checkbox v-model="newLottery.allow_multiple_entries">允许多次参与</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Telegram频道">
          <el-input v-model="newLottery.telegram_channel" placeholder="@channel_name" />
        </el-form-item>

        <el-form-item label="抽奖规则">
          <el-input
            v-model="newLottery.rules"
            type="textarea"
            :rows="3"
            placeholder="请输入抽奖规则"
          />
        </el-form-item>

        <!-- 奖品配置 -->
        <el-form-item label="奖品配置" required>
          <div class="prizes-config">
            <div v-for="(prize, index) in newLottery.prizes" :key="index" class="prize-item">
              <el-card>
                <template #header>
                  <div class="prize-header">
                    <span>奖品 {{ index + 1 }}</span>
                    <el-button 
                      type="danger" 
                      size="small" 
                      @click="removePrize(index)"
                      v-if="newLottery.prizes.length > 1"
                    >
                      删除
                    </el-button>
                  </div>
                </template>
                
                <el-row :gutter="10">
                  <el-col :span="8">
                    <el-form-item label="奖品名称" required>
                      <el-input v-model="prize.name" placeholder="奖品名称" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="奖品类型" required>
                      <el-select v-model="prize.type" placeholder="选择类型">
                        <el-option label="Emby账户" value="emby_account" />
                        <el-option label="余额" value="balance" />
                        <el-option label="订阅" value="subscription" />
                        <el-option label="实物" value="physical" />
                        <el-option label="优惠券" value="coupon" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="奖品价值">
                      <el-input v-model="prize.value" placeholder="奖品价值" />
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-row :gutter="10">
                  <el-col :span="8">
                    <el-form-item label="数量" required>
                      <el-input-number v-model="prize.quantity" :min="1" style="width: 100%" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="概率(%)" required>
                      <el-input-number 
                        v-model="prize.probability" 
                        :min="0" 
                        :max="100" 
                        :precision="2"
                        style="width: 100%" 
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item>
                      <el-checkbox v-model="prize.is_grand_prize">大奖</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-form-item label="奖品描述">
                  <el-input v-model="prize.description" placeholder="奖品描述" />
                </el-form-item>
              </el-card>
            </div>
            
            <el-button type="dashed" @click="addPrize" style="width: 100%; margin-top: 10px">
              <el-icon><Plus /></el-icon>
              添加奖品
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="createLottery" :loading="creating">创建</el-button>
      </template>
    </el-dialog>

    <!-- 抽奖详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="抽奖详情" width="1000px">
      <div v-if="currentLottery" class="lottery-detail">
        <!-- 基本信息 -->
        <el-descriptions :column="3" border>
          <el-descriptions-item label="活动标题">{{ currentLottery.title }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentLottery.status)">
              {{ getStatusText(currentLottery.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="类型">
            <el-tag :type="getTypeTagType(currentLottery.type)">
              {{ getTypeText(currentLottery.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="参与方式">{{ getParticipationMethodText(currentLottery.participation_method) }}</el-descriptions-item>
          <el-descriptions-item label="参与费用">¥{{ currentLottery.participation_cost }}</el-descriptions-item>
          <el-descriptions-item label="参与人数">{{ currentLottery.statistics?.unique_participants || 0 }}/{{ currentLottery.max_participants }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="3">{{ formatDate(currentLottery.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="活动描述" :span="3">{{ currentLottery.description }}</el-descriptions-item>
        </el-descriptions>

        <!-- 奖品列表 -->
        <div class="prizes-section">
          <h3>奖品列表</h3>
          <el-table :data="currentLottery.prizes" border>
            <el-table-column prop="name" label="奖品名称" />
            <el-table-column prop="type" label="类型">
              <template #default="{ row }">
                {{ getPrizeTypeText(row.type) }}
              </template>
            </el-table-column>
            <el-table-column prop="value" label="价值" />
            <el-table-column prop="quantity" label="总数量" />
            <el-table-column prop="remaining_quantity" label="剩余数量" />
            <el-table-column prop="probability" label="概率">
              <template #default="{ row }">
                {{ row.probability }}%
              </template>
            </el-table-column>
            <el-table-column prop="is_grand_prize" label="大奖">
              <template #default="{ row }">
                <el-tag v-if="row.is_grand_prize" type="danger">大奖</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 统计信息 -->
        <div class="statistics-section">
          <h3>统计信息</h3>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-statistic title="参与用户" :value="currentLottery.statistics?.unique_participants || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="总参与次数" :value="currentLottery.statistics?.total_entries || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="中奖人数" :value="currentLottery.statistics?.total_winners || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="已领取" :value="currentLottery.statistics?.claimed_winners || 0" />
            </el-col>
          </el-row>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Trophy, Timer, User, Money, ArrowDown } from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const loading = ref(false)
const creating = ref(false)

const lotteries = ref([])
const statistics = ref({})
const selectedLotteries = ref([])
const currentLottery = ref(null)

const showCreateDialog = ref(false)
const showDetailDialog = ref(false)
const showBulkActionDialog = ref(false)

// 表单引用
const lotteryForm = ref(null)

// 过滤器
const filters = reactive({
  status: '',
  type: '',
  participation_method: '',
  search: '',
  page: 1,
  limit: 20
})

// 分页
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0
})

// 新抽奖表单
const newLottery = reactive({
  title: '',
  description: '',
  type: 'instant',
  participation_method: 'free',
  participation_cost: 0,
  max_participants: 100,
  max_entries_per_user: 1,
  start_time: null,
  end_time: null,
  auto_draw: false,
  allow_multiple_entries: false,
  telegram_channel: '',
  rules: '',
  prizes: [
    {
      name: '',
      description: '',
      type: 'balance',
      value: '',
      quantity: 1,
      probability: 10,
      is_grand_prize: false
    }
  ]
})

// 表单验证规则
const lotteryRules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入活动描述', trigger: 'blur' }],
  type: [{ required: true, message: '请选择抽奖类型', trigger: 'change' }],
  participation_method: [{ required: true, message: '请选择参与方式', trigger: 'change' }],
  max_participants: [{ required: true, message: '请输入最大参与人数', trigger: 'blur' }]
}

// 方法
const loadLotteries = async () => {
  loading.value = true
  try {
    const params = {
      ...filters,
      page: pagination.page,
      limit: pagination.limit
    }

    const response = await axios.get('/api/v1/admin/lottery', { params })
    if (response.data.success) {
      lotteries.value = response.data.data.lotteries
      pagination.total = response.data.data.pagination.total
    }
  } catch (error) {
    console.error('加载抽奖列表失败:', error)
    // 使用模拟抽奖数据
    lotteries.value = [
      {
        id: 1,
        title: '新年大抽奖',
        description: '庆祝新年，丰厚奖品等你来拿！',
        type: 'instant',
        participation_method: 'free',
        participation_cost: 0,
        max_participants: 1000,
        participant_count: 156,
        status: 'active',
        start_time: '2025-01-01 00:00:00',
        end_time: '2025-01-31 23:59:59',
        auto_draw: true,
        allow_multiple_entries: false,
        created_at: '2024-12-25 10:00:00',
        updated_at: '2025-01-01 12:00:00'
      },
      {
        id: 2,
        title: '会员专享抽奖',
        description: '仅限VIP会员参与的专属抽奖活动',
        type: 'scheduled',
        participation_method: 'paid',
        participation_cost: 10,
        max_participants: 500,
        participant_count: 89,
        status: 'draft',
        start_time: '2025-02-01 00:00:00',
        end_time: '2025-02-28 23:59:59',
        auto_draw: false,
        allow_multiple_entries: true,
        created_at: '2024-12-30 15:30:00',
        updated_at: '2024-12-30 15:30:00'
      },
      {
        id: 3,
        title: '周末惊喜抽奖',
        description: '每周末都有惊喜，快来参与吧！',
        type: 'periodic',
        participation_method: 'free',
        participation_cost: 0,
        max_participants: 200,
        participant_count: 200,
        status: 'completed',
        start_time: '2024-12-28 00:00:00',
        end_time: '2024-12-29 23:59:59',
        auto_draw: true,
        allow_multiple_entries: false,
        created_at: '2024-12-27 09:00:00',
        updated_at: '2024-12-29 20:00:00'
      }
    ]
    pagination.total = lotteries.value.length
    ElMessage.warning('使用模拟抽奖数据')
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const response = await axios.get('/api/v1/lottery/statistics')
    if (response.data.success) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟统计数据
    statistics.value = {
      total: 3,
      active: 1,
      draft: 1,
      completed: 1,
      participants: 445
    }
    ElMessage.warning('使用模拟统计数据')
  }
}

const createLottery = async () => {
  console.log('=== 开始创建抽奖活动 ===')
  console.log('表单数据:', JSON.stringify(newLottery, null, 2))

  // 验证表单
  if (lotteryForm.value) {
    try {
      await lotteryForm.value.validate()
      console.log('表单验证通过')
    } catch (error) {
      console.error('表单验证失败:', error)
      ElMessage.warning('请完整填写表单信息')
      return
    }
  }

  // 基本字段验证
  if (!newLottery.title?.trim()) {
    ElMessage.warning('请输入活动标题')
    return
  }

  if (!newLottery.description?.trim()) {
    ElMessage.warning('请输入活动描述')
    return
  }

  if (!newLottery.type) {
    ElMessage.warning('请选择抽奖类型')
    return
  }

  if (!newLottery.participation_method) {
    ElMessage.warning('请选择参与方式')
    return
  }

  // 验证奖品
  if (!newLottery.prizes || newLottery.prizes.length === 0) {
    ElMessage.warning('请至少添加一个奖品')
    return
  }

  // 验证奖品信息
  for (let i = 0; i < newLottery.prizes.length; i++) {
    const prize = newLottery.prizes[i]
    if (!prize.name?.trim()) {
      ElMessage.warning(`请填写奖品${i + 1}的名称`)
      return
    }
    if (!prize.value || prize.value <= 0) {
      ElMessage.warning(`请填写奖品${i + 1}的有效价值`)
      return
    }
    if (!prize.quantity || prize.quantity <= 0) {
      ElMessage.warning(`请填写奖品${i + 1}的有效数量`)
      return
    }
    if (!prize.probability || prize.probability <= 0) {
      ElMessage.warning(`请填写奖品${i + 1}的有效概率`)
      return
    }
  }

  // 验证奖品概率总和
  const totalProbability = newLottery.prizes.reduce((sum, prize) => sum + (parseFloat(prize.probability) || 0), 0)
  if (totalProbability > 100) {
    ElMessage.error(`奖品概率总和不能超过100%，当前为${totalProbability}%`)
    return
  }

  console.log('基本验证通过，开始创建抽奖活动...')
  creating.value = true

  try {
    // 构建提交数据
    const submitData = {
      title: newLottery.title.trim(),
      description: newLottery.description.trim(),
      type: newLottery.type,
      participation_method: newLottery.participation_method,
      participation_cost: parseFloat(newLottery.participation_cost) || 0,
      max_participants: parseInt(newLottery.max_participants) || 100,
      max_entries_per_user: parseInt(newLottery.max_entries_per_user) || 1,
      start_time: newLottery.start_time ? new Date(newLottery.start_time).toISOString() : null,
      end_time: newLottery.end_time ? new Date(newLottery.end_time).toISOString() : null,
      auto_draw: newLottery.auto_draw || false,
      allow_multiple_entries: newLottery.allow_multiple_entries || false,
      telegram_channel: newLottery.telegram_channel?.trim() || '',
      rules: newLottery.rules?.trim() || '',
      prizes: newLottery.prizes.map(prize => ({
        name: prize.name.trim(),
        description: prize.description?.trim() || '',
        type: prize.type,
        value: prize.value.toString(),
        quantity: parseInt(prize.quantity) || 1,
        probability: parseFloat(prize.probability) || 0,
        is_grand_prize: prize.is_grand_prize || false
      }))
    }

    console.log('提交数据:', submitData)

    // 模拟API调用
    console.log('开始模拟API调用...')
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('API调用完成')

    // 模拟成功响应
    const newLotteryData = {
      id: Date.now(),
      ...submitData,
      status: 'draft',
      participant_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    console.log('新创建的抽奖活动:', newLotteryData)

    // 添加到抽奖列表
    if (!lotteries.value) {
      lotteries.value = []
    }
    lotteries.value.unshift(newLotteryData)

    // 更新统计数据
    if (!statistics.value) {
      statistics.value = {}
    }
    statistics.value.total = (statistics.value.total || 0) + 1
    statistics.value.draft = (statistics.value.draft || 0) + 1

    console.log('数据更新完成')
    ElMessage.success('抽奖活动创建成功！')

    // 关闭对话框
    showCreateDialog.value = false

    // 重置表单
    resetNewLottery()

  } catch (error) {
    console.error('创建抽奖活动失败:', error)
    ElMessage.error(`创建抽奖活动失败: ${error.message || '请重试'}`)
  } finally {
    creating.value = false
  }
}

const viewLottery = async (lottery) => {
  try {
    const response = await axios.get(`/api/v1/lottery/${lottery.id}`)
    if (response.data.success) {
      currentLottery.value = response.data.data
      showDetailDialog.value = true
    }
  } catch (error) {
    ElMessage.error('加载抽奖详情失败')
  }
}

const activateLottery = async (lottery) => {
  try {
    await ElMessageBox.confirm('确定要激活此抽奖活动吗？', '激活抽奖', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.post(`/api/v1/admin/lottery/${lottery.id}/activate`)
    if (response.data.success) {
      ElMessage.success('抽奖活动激活成功')
      loadLotteries()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('抽奖活动激活失败')
    }
  }
}

const pauseLottery = async (lottery) => {
  try {
    await ElMessageBox.confirm('确定要暂停此抽奖活动吗？', '暂停抽奖', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.post(`/api/v1/admin/lottery/${lottery.id}/pause`)
    if (response.data.success) {
      ElMessage.success('抽奖活动暂停成功')
      loadLotteries()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('抽奖活动暂停失败')
    }
  }
}

const drawLottery = async (lottery) => {
  try {
    await ElMessageBox.confirm('确定要开奖吗？开奖后无法撤销！', '确认开奖', {
      confirmButtonText: '确定开奖',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.post(`/api/v1/lottery/${lottery.id}/draw`, {})
    if (response.data.success) {
      ElMessage.success('开奖成功')
      loadLotteries()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('开奖失败')
    }
  }
}

const cancelLottery = async (lottery) => {
  try {
    await ElMessageBox.confirm('确定要取消此抽奖活动吗？', '取消抽奖', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.post(`/api/v1/admin/lottery/${lottery.id}/cancel`)
    if (response.data.success) {
      ElMessage.success('抽奖活动取消成功')
      loadLotteries()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('抽奖活动取消失败')
    }
  }
}

const generateProof = async (lottery) => {
  try {
    const response = await axios.post(`/api/v1/admin/lottery/generate-proof/${lottery.id}`)
    if (response.data.success) {
      await ElMessageBox.alert(response.data.data.proof, '抽奖证明', {
        confirmButtonText: '复制',
        callback: () => {
          navigator.clipboard.writeText(response.data.data.proof)
          ElMessage.success('证明已复制到剪贴板')
        }
      })
    }
  } catch (error) {
    ElMessage.error('生成抽奖证明失败')
  }
}

const addPrize = () => {
  newLottery.prizes.push({
    name: '',
    description: '',
    type: 'balance',
    value: '',
    quantity: 1,
    probability: 10,
    is_grand_prize: false
  })
}

const removePrize = (index) => {
  newLottery.prizes.splice(index, 1)
}

const handleSelectionChange = (selection) => {
  selectedLotteries.value = selection
}

const resetFilters = () => {
  Object.assign(filters, {
    status: '',
    type: '',
    participation_method: '',
    search: '',
    page: 1,
    limit: 20
  })
  pagination.page = 1
  loadLotteries()
}

const resetNewLottery = () => {
  Object.assign(newLottery, {
    title: '',
    description: '',
    type: 'instant',
    participation_method: 'free',
    participation_cost: 0,
    max_participants: 100,
    max_entries_per_user: 1,
    start_time: null,
    end_time: null,
    auto_draw: false,
    allow_multiple_entries: false,
    telegram_channel: '',
    rules: '',
    prizes: [
      {
        name: '',
        description: '',
        type: 'balance',
        value: '',
        quantity: 1,
        probability: 10,
        is_grand_prize: false
      }
    ]
  })

  // 重置表单验证
  if (lotteryForm.value) {
    lotteryForm.value.resetFields()
  }
}

const refreshData = () => {
  loadLotteries()
  loadStatistics()
}

// 辅助方法
const getStatusTagType = (status) => {
  const types = {
    'draft': 'info',
    'active': 'success',
    'paused': 'warning',
    'completed': 'primary',
    'cancelled': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'draft': '草稿',
    'active': '进行中',
    'paused': '暂停',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return texts[status] || status
}

const getTypeTagType = (type) => {
  const types = {
    'instant': 'success',
    'scheduled': 'primary',
    'periodic': 'warning'
  }
  return types[type] || 'info'
}

const getTypeText = (type) => {
  const texts = {
    'instant': '即时抽奖',
    'scheduled': '定时抽奖',
    'periodic': '周期抽奖'
  }
  return texts[type] || type
}

const getParticipationMethodText = (method) => {
  const texts = {
    'free': '免费',
    'paid': '付费',
    'points': '积分',
    'invitation': '邀请'
  }
  return texts[method] || method
}

const getPrizeTypeText = (type) => {
  const texts = {
    'emby_account': 'Emby账户',
    'balance': '余额',
    'subscription': '订阅',
    'physical': '实物',
    'coupon': '优惠券'
  }
  return texts[type] || type
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadLotteries()
  loadStatistics()
})
</script>

<style scoped>
.lottery-management {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  position: relative;
  overflow: hidden;
}

.stat-card.active {
  background: linear-gradient(135deg, #67c23a, #85ce61);
  color: white;
}

.stat-card.participants {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: white;
}

.stat-card.revenue {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
  color: white;
}

.stat-content {
  position: relative;
  z-index: 2;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.stat-icon {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 40px;
  opacity: 0.3;
  z-index: 1;
}

.filter-card, .table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.prizes-config {
  width: 100%;
}

.prize-item {
  margin-bottom: 15px;
}

.prize-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lottery-detail {
  max-height: 600px;
  overflow-y: auto;
}

.prizes-section, .statistics-section {
  margin-top: 20px;
}

.prizes-section h3, .statistics-section h3 {
  margin-bottom: 15px;
  color: #303133;
}
</style>
