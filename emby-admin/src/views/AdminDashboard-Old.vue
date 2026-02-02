<template>
  <div class="admin-dashboard">
    <!-- 顶部导航 -->
    <el-header class="header">
      <div class="header-content">
        <div class="logo">
          <el-icon><Monitor /></el-icon>
          <span>Emby管理后台</span>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新数据
          </el-button>
          <el-dropdown>
            <el-button>
              <el-icon><User /></el-icon>
              管理员
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </el-header>

    <el-container class="main-container">
      <!-- 侧边栏 -->
      <el-aside class="sidebar" width="250px">
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="dashboard">
            <el-icon><Odometer /></el-icon>
            <span>仪表盘</span>
          </el-menu-item>
          <el-menu-item index="accounts">
            <el-icon><UserFilled /></el-icon>
            <span>账户管理</span>
          </el-menu-item>
          <el-menu-item index="plans">
            <el-icon><Tickets /></el-icon>
            <span>套餐管理</span>
          </el-menu-item>
          <el-menu-item index="orders">
            <el-icon><ShoppingCart /></el-icon>
            <span>订单管理</span>
          </el-menu-item>
          <el-menu-item index="users">
            <el-icon><Avatar /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="agents">
            <el-icon><Connection /></el-icon>
            <span>代理商管理</span>
          </el-menu-item>
          <el-menu-item index="wallet">
            <el-icon><Wallet /></el-icon>
            <span>钱包管理</span>
          </el-menu-item>
          <el-menu-item index="settings">
            <el-icon><Setting /></el-icon>
            <span>系统设置</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <!-- 仪表盘 -->
        <div v-if="activeMenu === 'dashboard'" class="dashboard">
          <ModernDashboard />
        </div>

        <!-- 账户管理 -->
        <div v-else-if="activeMenu === 'accounts'" class="accounts-management">
          <div class="page-header">
            <h1>账户管理</h1>
            <el-button type="primary" @click="showCreateAccount">
              <el-icon><Plus /></el-icon>
              创建账户
            </el-button>
          </div>

          <el-card>
            <div class="table-toolbar">
              <el-input
                v-model="searchText"
                placeholder="搜索账户..."
                style="width: 300px"
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <div class="toolbar-actions">
                <el-select v-model="statusFilter" placeholder="状态筛选" style="width: 120px">
                  <el-option label="全部" value=""></el-option>
                  <el-option label="活跃" value="active"></el-option>
                  <el-option label="暂停" value="suspended"></el-option>
                  <el-option label="过期" value="expired"></el-option>
                </el-select>
              </div>
            </div>

            <el-table :data="filteredAccounts" style="width: 100%" v-loading="loading">
              <el-table-column prop="id" label="ID" width="80"></el-table-column>
              <el-table-column prop="username" label="用户名" width="150"></el-table-column>
              <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="expires_at" label="到期时间" width="180">
                <template #default="scope">
                  {{ formatDate(scope.row.expires_at) }}
                </template>
              </el-table-column>
              <el-table-column prop="device_limit" label="设备限制" width="100"></el-table-column>
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button size="small" @click="editAccount(scope.row)">编辑</el-button>
                  <el-button size="small" type="warning" @click="suspendAccount(scope.row)">暂停</el-button>
                  <el-button size="small" type="danger" @click="deleteAccount(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="totalAccounts"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </el-card>
        </div>

        <!-- 其他菜单的占位内容 -->
        <div v-else class="placeholder-content">
          <el-empty description="功能开发中...">
            <el-button type="primary" @click="activeMenu = 'dashboard'">返回仪表盘</el-button>
          </el-empty>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ModernDashboard from '../components/ModernDashboard.vue'
import {
  Monitor,
  Refresh,
  User,
  ArrowDown,
  Odometer,
  UserFilled,
  Tickets,
  ShoppingCart,
  Avatar,
  Connection,
  Wallet,
  Setting,
  Plus,
  Search,
  Filter
} from '@element-plus/icons-vue'

// 响应式数据
const activeMenu = ref('dashboard')
const loading = ref(false)
const searchText = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalAccounts = ref(0)

const stats = ref({
  total: 0,
  active: 0,
  suspended: 0,
  expired: 0
})

const accounts = ref([])
const recentAccounts = ref([])

const systemHealth = ref({
  api: true,
  database: true,
  redis: false,
  emby: false
})

// 计算属性
const filteredAccounts = computed(() => {
  let filtered = accounts.value
  
  if (searchText.value) {
    filtered = filtered.filter((account: any) => 
      account.username.toLowerCase().includes(searchText.value.toLowerCase()) ||
      account.email.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }
  
  if (statusFilter.value) {
    filtered = filtered.filter((account: any) => account.status === statusFilter.value)
  }
  
  return filtered
})

// 方法
const handleMenuSelect = (key: string) => {
  console.log('Menu selected:', key)
  activeMenu.value = key
  if (key === 'accounts') {
    fetchAccounts()
  }
}

const refreshData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchStats(),
      fetchRecentAccounts(),
      testSystemHealth()
    ])
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败')
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts/stats')
    const data = await response.json()
    if (data.success) {
      stats.value = data.data.stats
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 使用默认数据
    stats.value = { total: 4, active: 2, suspended: 1, expired: 1 }
  }
}

const fetchAccounts = async () => {
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/v1/emby-accounts?page=${currentPage.value}&limit=${pageSize.value}`)
    const data = await response.json()
    if (data.success) {
      accounts.value = data.data.accounts || []
      totalAccounts.value = data.data.total || 0
    }
  } catch (error) {
    console.error('获取账户列表失败:', error)
    ElMessage.error('获取账户列表失败')
  } finally {
    loading.value = false
  }
}

const fetchRecentAccounts = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts?limit=5')
    const data = await response.json()
    if (data.success) {
      recentAccounts.value = data.data.accounts || []
    }
  } catch (error) {
    console.error('获取最近账户失败:', error)
  }
}

const testSystemHealth = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/health')
    const data = await response.json()
    if (data.success) {
      systemHealth.value = {
        api: true,
        database: data.data.database || false,
        redis: data.data.redis || false,
        emby: data.data.emby || false
      }
    }
  } catch (error) {
    systemHealth.value = {
      api: false,
      database: false,
      redis: false,
      emby: false
    }
  }
}

const getStatusText = (status: string) => {
  const statusMap: { [key: string]: string } = {
    active: '活跃',
    suspended: '暂停',
    expired: '过期',
    deleted: '已删除'
  }
  return statusMap[status] || status
}

const getStatusType = (status: string) => {
  const typeMap: { [key: string]: string } = {
    active: 'success',
    suspended: 'warning',
    expired: 'danger',
    deleted: 'info'
  }
  return typeMap[status] || 'info'
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  fetchAccounts()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  fetchAccounts()
}

const showCreateAccount = async () => {
  try {
    const { value: formData } = await ElMessageBox.prompt(
      '请填写账户信息（格式：用户名,邮箱,密码,套餐ID）',
      '创建新账户',
      {
        confirmButtonText: '创建',
        cancelButtonText: '取消',
        inputPlaceholder: '例如：testuser,test@example.com,123456,1'
      }
    )

    const [username, email, password, plan_id] = formData.split(',').map(s => s.trim())

    if (!username || !email || !password || !plan_id) {
      ElMessage.error('请按格式填写完整信息')
      return
    }

    const response = await fetch('http://localhost:3000/api/v1/emby-accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({
        username,
        email,
        password,
        plan_id: parseInt(plan_id),
        device_limit: 4,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      })
    })

    const data = await response.json()

    if (data.success) {
      ElMessage.success('账户创建成功')
      fetchAccounts()
    } else {
      ElMessage.error(data.message || '创建失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('创建账户失败')
    }
  }
}

const editAccount = async (account: any) => {
  try {
    const { value: newEmail } = await ElMessageBox.prompt(
      '请输入新的邮箱地址',
      `编辑账户: ${account.username}`,
      {
        confirmButtonText: '保存',
        cancelButtonText: '取消',
        inputValue: account.email,
        inputPlaceholder: '请输入邮箱地址'
      }
    )

    const response = await fetch(`http://localhost:3000/api/v1/emby-accounts/${account.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({ email: newEmail })
    })

    const data = await response.json()

    if (data.success) {
      ElMessage.success('账户更新成功')
      fetchAccounts()
    } else {
      ElMessage.error(data.message || '更新失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('更新账户失败')
    }
  }
}

const suspendAccount = async (account: any) => {
  try {
    await ElMessageBox.confirm(`确定要暂停账户 ${account.username} 吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await fetch(`http://localhost:3000/api/v1/emby-accounts/${account.id}/suspend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({ reason: '管理员暂停', duration_days: 30 })
    })

    const data = await response.json()

    if (data.success) {
      ElMessage.success('账户已暂停')
      fetchAccounts()
    } else {
      ElMessage.error(data.message || '暂停失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('暂停账户失败')
    }
  }
}

const deleteAccount = async (account: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除账户 ${account.username} 吗？此操作不可恢复！`, '危险操作', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'error'
    })

    const response = await fetch(`http://localhost:3000/api/v1/emby-accounts/${account.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    })

    const data = await response.json()

    if (data.success) {
      ElMessage.success('账户已删除')
      fetchAccounts()
    } else {
      ElMessage.error(data.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除账户失败')
    }
  }
}

const viewAllAccounts = () => {
  activeMenu.value = 'accounts'
  fetchAccounts()
}

onMounted(() => {
  console.log('AdminDashboard mounted, activeMenu:', activeMenu.value)
  // 强制设置为dashboard确保显示正确内容
  activeMenu.value = 'dashboard'
  refreshData()
})
</script>

<style scoped>
/* 强制全屏后台管理 */
.admin-dashboard {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f0f2f5;
}

/* 顶部导航 - 全屏宽度 */
.header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  width: 100vw;
  position: relative;
  z-index: 1000;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
}

.logo .el-icon {
  margin-right: 8px;
  font-size: 20px;
  color: #409eff;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 主容器 - 全屏布局 */
.main-container {
  flex: 1;
  height: calc(100vh - 60px);
  width: 100vw;
  display: flex;
  overflow: hidden;
}

/* 侧边栏 - 固定高度 */
.sidebar {
  background: #304156;
  border-right: none;
  height: 100%;
  overflow-y: auto;
}

.sidebar-menu {
  border-right: none;
  background: #304156;
}

.sidebar-menu .el-menu-item {
  color: #bfcbd9;
  border-bottom: 1px solid #263445;
}

.sidebar-menu .el-menu-item:hover {
  background: #263445;
  color: #fff;
}

.sidebar-menu .el-menu-item.is-active {
  background: #409eff;
  color: #fff;
}

.sidebar-menu .el-icon {
  margin-right: 8px;
}

/* 主内容区 - 全屏内容 */
.main-content {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
  flex: 1;
  height: 100%;
  width: 100%;
}

/* 页面标题 */
.page-header {
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header h1 {
  font-size: 24px;
  color: #2c3e50;
  margin: 0;
}

.page-header p {
  color: #666;
  margin: 4px 0 0 0;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 8px 0;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.stat-icon .el-icon {
  font-size: 24px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.active {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.stat-icon.suspended {
  background: linear-gradient(135deg, #e6a23c 0%, #f7ba2a 100%);
}

.stat-icon.expired {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

/* 仪表盘内容 */
.dashboard-content {
  margin-top: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recent-accounts {
  max-height: 300px;
  overflow-y: auto;
}

.account-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.account-item:last-child {
  border-bottom: none;
}

.account-info {
  flex: 1;
}

.account-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.account-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  color: white;
}

.account-status.active {
  background: #67c23a;
}

.account-status.suspended {
  background: #e6a23c;
}

.account-status.expired {
  background: #f56c6c;
}

.account-date {
  font-size: 12px;
  color: #999;
}

.system-status {
  padding: 8px 0;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.status-item:last-child {
  border-bottom: none;
}

.status-label {
  color: #2c3e50;
  font-weight: 500;
}

/* 账户管理 */
.accounts-management .page-header {
  align-items: flex-start;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.toolbar-actions {
  display: flex;
  gap: 12px;
}

.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 占位内容 */
.placeholder-content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px !important;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .table-toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .header-content {
    padding: 0 12px;
  }

  .main-content {
    padding: 12px;
  }
}

@media (max-width: 480px) {
  .sidebar {
    width: 60px !important;
  }

  .sidebar-menu .el-menu-item span {
    display: none;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
  }

  .stat-icon {
    margin-right: 0;
    margin-bottom: 8px;
  }
}
</style>
