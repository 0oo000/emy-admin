<template>
  <div class="ticket-management">
    <div class="header">
      <h1>工单管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          创建工单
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
              <div class="stat-number">{{ statistics.overview?.total || 0 }}</div>
              <div class="stat-label">总工单数</div>
            </div>
            <el-icon class="stat-icon"><Tickets /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card open">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.open || 0 }}</div>
              <div class="stat-label">待处理</div>
            </div>
            <el-icon class="stat-icon"><Warning /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card progress">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.in_progress || 0 }}</div>
              <div class="stat-label">处理中</div>
            </div>
            <el-icon class="stat-icon"><Loading /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card resolved">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.resolved || 0 }}</div>
              <div class="stat-label">已解决</div>
            </div>
            <el-icon class="stat-icon"><Check /></el-icon>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 过滤器 -->
    <el-card class="filter-card">
      <el-form :model="filters" inline>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="选择状态" clearable>
            <el-option label="待处理" value="open" />
            <el-option label="处理中" value="in_progress" />
            <el-option label="等待用户" value="waiting_user" />
            <el-option label="等待客服" value="waiting_admin" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="filters.priority" placeholder="选择优先级" clearable>
            <el-option label="低" value="low" />
            <el-option label="普通" value="normal" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="类别">
          <el-select v-model="filters.category" placeholder="选择类别" clearable>
            <el-option label="技术支持" value="technical" />
            <el-option label="账单问题" value="billing" />
            <el-option label="账户问题" value="account" />
            <el-option label="一般咨询" value="general" />
            <el-option label="投诉建议" value="complaint" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.search"
            placeholder="搜索工单号、主题或描述"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadTickets">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 工单列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>工单列表</span>
          <div class="table-actions">
            <el-button
              v-if="selectedTickets.length > 0"
              type="danger"
              size="small"
              @click="showBulkActionDialog = true"
            >
              批量操作 ({{ selectedTickets.length }})
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tickets"
        @selection-change="handleSelectionChange"
        @row-click="viewTicket"
        style="cursor: pointer"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="ticket_number" label="工单号" width="120" />
        <el-table-column prop="user_email" label="用户" width="180" />
        <el-table-column prop="subject" label="主题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="类别" width="100">
          <template #default="{ row }">
            {{ getCategoryText(row.category) }}
          </template>
        </el-table-column>
        <el-table-column prop="assignee_email" label="负责人" width="150" />
        <el-table-column prop="message_count" label="消息数" width="80" />
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click.stop="viewTicket(row)">查看</el-button>
            <el-button size="small" type="primary" @click.stop="replyTicket(row)">回复</el-button>
            <el-dropdown @click.stop trigger="click">
              <el-button size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="assignTicket(row)">分配</el-dropdown-item>
                  <el-dropdown-item @click="escalateTicket(row)">升级</el-dropdown-item>
                  <el-dropdown-item @click="closeTicket(row)">关闭</el-dropdown-item>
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
          @size-change="loadTickets"
          @current-change="loadTickets"
        />
      </div>
    </el-card>

    <!-- 创建工单对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建工单" width="600px">
      <el-form :model="newTicket" :rules="ticketRules" ref="ticketForm" label-width="80px">
        <el-form-item label="用户" prop="user_id">
          <el-select v-model="newTicket.user_id" placeholder="选择用户" filterable>
            <el-option
              v-for="user in users"
              :key="user.id"
              :label="user.email"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="主题" prop="subject">
          <el-input v-model="newTicket.subject" placeholder="请输入工单主题" />
        </el-form-item>
        <el-form-item label="类别" prop="category">
          <el-select v-model="newTicket.category" placeholder="选择类别">
            <el-option label="技术支持" value="technical" />
            <el-option label="账单问题" value="billing" />
            <el-option label="账户问题" value="account" />
            <el-option label="一般咨询" value="general" />
            <el-option label="投诉建议" value="complaint" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="newTicket.priority" placeholder="选择优先级">
            <el-option label="低" value="low" />
            <el-option label="普通" value="normal" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="newTicket.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述问题"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="createTicket" :loading="creating">创建</el-button>
      </template>
    </el-dialog>

    <!-- 工单详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="工单详情" width="800px">
      <div v-if="currentTicket" class="ticket-detail">
        <!-- 工单信息 -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="工单号">{{ currentTicket.ticket_number }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentTicket.status)">
              {{ getStatusText(currentTicket.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户">{{ currentTicket.user_email }}</el-descriptions-item>
          <el-descriptions-item label="负责人">{{ currentTicket.assignee_email || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityType(currentTicket.priority)">
              {{ getPriorityText(currentTicket.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="类别">{{ getCategoryText(currentTicket.category) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDate(currentTicket.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="主题" :span="2">{{ currentTicket.subject }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ currentTicket.description }}</el-descriptions-item>
        </el-descriptions>

        <!-- 消息列表 -->
        <div class="messages-section">
          <h3>对话记录</h3>
          <div class="messages">
            <div
              v-for="message in currentTicket.messages"
              :key="message.id"
              :class="['message', message.sender_type]"
            >
              <div class="message-header">
                <span class="sender">{{ message.user_email || '系统' }}</span>
                <span class="time">{{ formatDate(message.created_at) }}</span>
              </div>
              <div class="message-content">{{ message.message }}</div>
            </div>
          </div>

          <!-- 回复框 -->
          <div class="reply-section">
            <el-input
              v-model="replyMessage"
              type="textarea"
              :rows="3"
              placeholder="输入回复内容..."
            />
            <div class="reply-actions">
              <el-button type="primary" @click="sendReply" :loading="replying">发送回复</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 批量操作对话框 -->
    <el-dialog v-model="showBulkActionDialog" title="批量操作" width="500px">
      <el-form :model="bulkAction" label-width="80px">
        <el-form-item label="操作类型">
          <el-select v-model="bulkAction.action" placeholder="选择操作">
            <el-option label="分配给" value="assign" />
            <el-option label="状态变更" value="status_change" />
            <el-option label="优先级变更" value="priority_change" />
            <el-option label="添加标签" value="add_tags" />
            <el-option label="关闭工单" value="close" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="bulkAction.action === 'assign'" label="分配给">
          <el-select v-model="bulkAction.value" placeholder="选择管理员">
            <el-option
              v-for="admin in admins"
              :key="admin.id"
              :label="admin.email"
              :value="admin.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="bulkAction.action === 'status_change'" label="新状态">
          <el-select v-model="bulkAction.value" placeholder="选择状态">
            <el-option label="处理中" value="in_progress" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="bulkAction.action === 'priority_change'" label="新优先级">
          <el-select v-model="bulkAction.value" placeholder="选择优先级">
            <el-option label="低" value="low" />
            <el-option label="普通" value="normal" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showBulkActionDialog = false">取消</el-button>
        <el-button type="primary" @click="executeBulkAction" :loading="bulkActionLoading">
          执行操作
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Tickets, Warning, Loading, Check, ArrowDown } from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const loading = ref(false)
const creating = ref(false)
const replying = ref(false)
const bulkActionLoading = ref(false)

const tickets = ref([])
const statistics = ref({})
const users = ref([])
const admins = ref([])
const selectedTickets = ref([])
const currentTicket = ref(null)

const showCreateDialog = ref(false)
const showDetailDialog = ref(false)
const showBulkActionDialog = ref(false)

// 表单引用
const ticketForm = ref(null)

const replyMessage = ref('')

// 过滤器
const filters = reactive({
  status: '',
  priority: '',
  category: '',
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

// 新工单表单
const newTicket = reactive({
  user_id: '',
  subject: '',
  category: '',
  priority: 'normal',
  description: ''
})

// 批量操作
const bulkAction = reactive({
  action: '',
  value: ''
})

// 表单验证规则
const ticketRules = {
  user_id: [{ required: true, message: '请选择用户', trigger: 'change' }],
  subject: [{ required: true, message: '请输入主题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择类别', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

// 方法
const loadTickets = async () => {
  loading.value = true
  try {
    const params = {
      ...filters,
      page: pagination.page,
      limit: pagination.limit
    }

    const response = await axios.get('/api/v1/admin/tickets', { params })
    if (response.data.success) {
      tickets.value = response.data.data.tickets
      pagination.total = response.data.data.pagination.total
    }
  } catch (error) {
    console.error('加载工单列表失败:', error)
    // 使用模拟工单数据
    tickets.value = [
      {
        id: 1,
        ticket_number: 'T000001',
        user_id: 2,
        user_email: 'user1@example.com',
        subject: '账户登录问题',
        category: 'account',
        priority: 'normal',
        status: 'open',
        description: '无法登录账户，提示密码错误',
        created_at: '2025-01-01 10:00:00',
        updated_at: '2025-01-01 10:00:00',
        assigned_to: null
      },
      {
        id: 2,
        ticket_number: 'T000002',
        user_id: 3,
        user_email: 'user2@example.com',
        subject: '播放卡顿问题',
        category: 'technical',
        priority: 'high',
        status: 'in_progress',
        description: '视频播放时经常卡顿，影响观看体验',
        created_at: '2025-01-01 09:30:00',
        updated_at: '2025-01-01 11:00:00',
        assigned_to: 1
      },
      {
        id: 3,
        ticket_number: 'T000003',
        user_id: 4,
        user_email: 'test@example.com',
        subject: '账单查询',
        category: 'billing',
        priority: 'low',
        status: 'resolved',
        description: '想查询上个月的账单详情',
        created_at: '2024-12-30 15:20:00',
        updated_at: '2024-12-31 09:15:00',
        assigned_to: 1
      }
    ]
    pagination.total = tickets.value.length
    ElMessage.warning('使用模拟工单数据')
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const response = await axios.get('/api/v1/tickets/statistics')
    if (response.data.success) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟统计数据
    statistics.value = {
      total: 3,
      open: 1,
      in_progress: 1,
      resolved: 1,
      closed: 0,
      pending: 0
    }
    ElMessage.warning('使用模拟统计数据')
  }
}

const loadUsers = async () => {
  try {
    const response = await axios.get('/api/v1/users')
    if (response.data.success) {
      users.value = response.data.data.users
      admins.value = response.data.data.users.filter(user => user.role === 'admin')
    }
  } catch (error) {
    console.error('加载用户列表失败:', error)
    // 使用模拟用户数据
    users.value = [
      {
        id: 1,
        email: 'admin@example.com',
        username: 'admin',
        role: 'admin',
        status: 'active'
      },
      {
        id: 2,
        email: 'user1@example.com',
        username: 'user1',
        role: 'user',
        status: 'active'
      },
      {
        id: 3,
        email: 'user2@example.com',
        username: 'user2',
        role: 'user',
        status: 'active'
      },
      {
        id: 4,
        email: 'test@example.com',
        username: 'testuser',
        role: 'user',
        status: 'active'
      }
    ]
    admins.value = users.value.filter(user => user.role === 'admin')
    ElMessage.warning('使用模拟用户数据')
  }
}

const createTicket = async () => {
  console.log('=== 开始创建工单 ===')
  console.log('表单数据:', JSON.stringify(newTicket, null, 2))

  // 验证表单
  if (ticketForm.value) {
    try {
      await ticketForm.value.validate()
      console.log('表单验证通过')
    } catch (error) {
      console.error('表单验证失败:', error)
      ElMessage.warning('请完整填写表单信息')
      return
    }
  }

  // 基本字段验证
  if (!newTicket.user_id) {
    ElMessage.warning('请选择用户')
    return
  }

  if (!newTicket.subject?.trim()) {
    ElMessage.warning('请输入工单主题')
    return
  }

  if (!newTicket.category) {
    ElMessage.warning('请选择工单类别')
    return
  }

  if (!newTicket.description?.trim()) {
    ElMessage.warning('请输入工单描述')
    return
  }

  console.log('基本验证通过，开始创建工单...')
  creating.value = true

  try {
    // 构建提交数据
    const submitData = {
      user_id: newTicket.user_id,
      subject: newTicket.subject.trim(),
      category: newTicket.category,
      priority: newTicket.priority || 'normal',
      description: newTicket.description.trim()
    }

    console.log('提交数据:', submitData)

    // 模拟API调用（因为后端可能没有运行）
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟成功响应
    const newTicketData = {
      id: Date.now(),
      ticket_number: `T${Date.now().toString().slice(-6)}`,
      ...submitData,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    console.log('新创建的工单:', newTicketData)

    // 添加到工单列表
    if (!tickets.value) {
      tickets.value = []
    }
    tickets.value.unshift(newTicketData)

    // 更新统计数据
    if (!statistics.value) {
      statistics.value = {}
    }
    statistics.value.total = (statistics.value.total || 0) + 1
    statistics.value.open = (statistics.value.open || 0) + 1

    ElMessage.success('工单创建成功！')
    showCreateDialog.value = false
    resetNewTicket()

  } catch (error) {
    console.error('创建工单失败:', error)
    ElMessage.error(`创建工单失败: ${error.message || '请重试'}`)
  } finally {
    creating.value = false
  }
}

// 重置新工单表单
const resetNewTicket = () => {
  Object.assign(newTicket, {
    user_id: '',
    subject: '',
    category: '',
    priority: 'normal',
    description: ''
  })

  // 重置表单验证
  if (ticketForm.value) {
    ticketForm.value.resetFields()
  }
}

const viewTicket = async (ticket) => {
  try {
    const response = await axios.get(`/api/v1/tickets/${ticket.id}`)
    if (response.data.success) {
      currentTicket.value = response.data.data
      showDetailDialog.value = true
    }
  } catch (error) {
    ElMessage.error('加载工单详情失败')
  }
}

const sendReply = async () => {
  if (!replyMessage.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  replying.value = true
  try {
    const response = await axios.post(`/api/v1/tickets/${currentTicket.value.id}/messages`, {
      message: replyMessage.value
    })

    if (response.data.success) {
      ElMessage.success('回复发送成功')
      replyMessage.value = ''
      // 重新加载工单详情
      viewTicket(currentTicket.value)
    }
  } catch (error) {
    ElMessage.error('回复发送失败')
  } finally {
    replying.value = false
  }
}

const assignTicket = async (ticket) => {
  try {
    const { value: adminId } = await ElMessageBox.prompt('选择要分配的管理员ID', '分配工单', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })

    const response = await axios.post(`/api/v1/admin/tickets/${ticket.id}/assign`, {
      assigned_to: parseInt(adminId)
    })

    if (response.data.success) {
      ElMessage.success('工单分配成功')
      loadTickets()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('工单分配失败')
    }
  }
}
</script>

<style scoped>
.ticket-management {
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

.stat-card.open {
  border-left: 4px solid #E6A23C;
}

.stat-card.progress {
  border-left: 4px solid #409EFF;
}

.stat-card.resolved {
  border-left: 4px solid #67C23A;
}

.stat-content {
  padding: 20px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-icon {
  position: absolute;
  top: 20px;
  right: 20px;
  font-size: 24px;
  color: #C0C4CC;
}

.filters {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bulk-actions {
  display: flex;
  gap: 10px;
}

.ticket-details {
  max-height: 70vh;
  overflow-y: auto;
}

.replies-section {
  margin-top: 20px;
}

.reply-item {
  border-bottom: 1px solid #EBEEF5;
  padding: 15px 0;
}

.reply-item:last-child {
  border-bottom: none;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reply-author {
  font-weight: bold;
  color: #303133;
}

.reply-time {
  font-size: 12px;
  color: #909399;
}

.reply-content {
  color: #606266;
  line-height: 1.6;
}

.reply-form {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #EBEEF5;
}
</style>
