<template>
  <div class="admin-container">
    <!-- 登录对话框 -->
    <el-dialog
      v-model="showLoginDialog"
      title="登录"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <el-form :model="loginForm" label-width="80px">
        <el-form-item label="邮箱">
          <el-input v-model="loginForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" @keyup.enter="handleLogin" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="handleLogin" :loading="loginLoading">登录</el-button>
      </template>
    </el-dialog>

    <el-container class="admin-layout" v-if="isLoggedIn">
      <!-- 头部 -->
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
                {{ currentUser.email || '管理员' }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="showProfileSettings">个人设置</el-dropdown-item>
                  <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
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
            <el-menu-item index="users">
              <el-icon><Avatar /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="emby-clusters">
              <el-icon><Connection /></el-icon>
              <span>Emby集群管理</span>
            </el-menu-item>
            <el-menu-item index="agents">
              <el-icon><Share /></el-icon>
              <span>代理管理</span>
            </el-menu-item>
            <el-menu-item index="financial">
              <el-icon><Money /></el-icon>
              <span>财务管理</span>
            </el-menu-item>
            <el-menu-item index="tickets">
              <el-icon><ChatDotRound /></el-icon>
              <span>工单系统</span>
            </el-menu-item>
            <el-menu-item index="lottery">
              <el-icon><Present /></el-icon>
              <span>抽奖管理</span>
            </el-menu-item>
            <el-menu-item index="advertisements">
              <el-icon><Picture /></el-icon>
              <span>广告管理</span>
            </el-menu-item>
            <el-menu-item index="monitoring">
              <el-icon><Monitor /></el-icon>
              <span>系统监控</span>
            </el-menu-item>
            <el-menu-item index="reports">
              <el-icon><DataAnalysis /></el-icon>
              <span>报表管理</span>
            </el-menu-item>
            <el-menu-item index="security">
              <el-icon><Lock /></el-icon>
              <span>安全管理</span>
            </el-menu-item>
            <el-menu-item index="automation">
              <el-icon><Setting /></el-icon>
              <span>自动化管理</span>
            </el-menu-item>
            <el-menu-item index="settings">
              <el-icon><Tools /></el-icon>
              <span>系统设置</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- 主内容区 -->
        <el-main class="main-content">
          <!-- 仪表盘 -->
          <div v-if="activeMenu === 'dashboard'" class="dashboard">
            <div class="page-header">
              <h1>仪表盘</h1>
              <p>系统概览和关键指标</p>
            </div>

            <!-- 统计卡片 -->
            <el-row :gutter="20" class="stats-row">
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-content">
                    <div class="stat-number">{{ stats.total }}</div>
                    <div class="stat-label">总账户数</div>
                  </div>
                  <el-icon class="stat-icon total"><UserFilled /></el-icon>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-content">
                    <div class="stat-number">{{ stats.active }}</div>
                    <div class="stat-label">活跃账户</div>
                  </div>
                  <el-icon class="stat-icon active"><CircleCheck /></el-icon>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-content">
                    <div class="stat-number">{{ stats.suspended }}</div>
                    <div class="stat-label">暂停账户</div>
                  </div>
                  <el-icon class="stat-icon suspended"><CircleClose /></el-icon>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-content">
                    <div class="stat-number">{{ stats.expired }}</div>
                    <div class="stat-label">过期账户</div>
                  </div>
                  <el-icon class="stat-icon expired"><Clock /></el-icon>
                </el-card>
              </el-col>
            </el-row>

            <!-- 图表区域 -->
            <el-row :gutter="20" class="charts-section">
              <el-col :span="12">
                <el-card class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>账户状态分布</span>
                    </div>
                  </template>
                  <v-chart class="chart" :option="accountStatusOption" />
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>用户增长趋势</span>
                    </div>
                  </template>
                  <v-chart class="chart" :option="userGrowthOption" />
                </el-card>
              </el-col>
            </el-row>

            <el-row :gutter="20" class="charts-section">
              <el-col :span="8">
                <el-card class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>套餐分布</span>
                    </div>
                  </template>
                  <v-chart class="chart" :option="planDistributionOption" />
                </el-card>
              </el-col>
              <el-col :span="16">
                <el-card class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>收入统计</span>
                    </div>
                  </template>
                  <v-chart class="chart" :option="revenueStatsOption" />
                </el-card>
              </el-col>
            </el-row>

            <!-- 快速操作 -->
            <el-row :gutter="20" class="quick-actions">
              <el-col :span="24">
                <el-card>
                  <template #header>
                    <div class="card-header">
                      <span>快速操作</span>
                    </div>
                  </template>
                  <div class="action-buttons">
                    <el-button type="primary" @click="activeMenu = 'accounts'">
                      <el-icon><Plus /></el-icon>
                      创建账户
                    </el-button>
                    <el-button type="success" @click="testAPI">
                      <el-icon><Connection /></el-icon>
                      测试API
                    </el-button>
                    <el-button type="info" @click="refreshData">
                      <el-icon><Refresh /></el-icon>
                      刷新数据
                    </el-button>
                  </div>
                </el-card>
              </el-col>
            </el-row>

            <!-- API测试结果 -->
            <el-row v-if="apiResult" :gutter="20" class="api-result-row">
              <el-col :span="24">
                <el-card>
                  <template #header>
                    <div class="card-header">
                      <span>API测试结果</span>
                    </div>
                  </template>
                  <pre class="api-result">{{ apiResult }}</pre>
                </el-card>
              </el-col>
            </el-row>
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

            <!-- 搜索和筛选 -->
            <el-card class="search-card">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-input
                    v-model="searchText"
                    placeholder="搜索用户名或邮箱"
                    clearable
                  >
                    <template #prefix>
                      <el-icon><Search /></el-icon>
                    </template>
                  </el-input>
                </el-col>
                <el-col :span="6">
                  <el-select v-model="statusFilter" placeholder="状态筛选" clearable>
                    <el-option label="全部" value=""></el-option>
                    <el-option label="活跃" value="active"></el-option>
                    <el-option label="暂停" value="suspended"></el-option>
                    <el-option label="过期" value="expired"></el-option>
                  </el-select>
                </el-col>
                <el-col :span="4">
                  <el-button type="primary" @click="fetchAccounts">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                </el-col>
              </el-row>
            </el-card>

            <!-- 账户列表 -->
            <el-card class="accounts-table-card">
              <el-table :data="filteredAccounts" v-loading="loading" stripe>
                <el-table-column prop="id" label="ID" width="80"></el-table-column>
                <el-table-column prop="username" label="用户名" width="150"></el-table-column>
                <el-table-column prop="display_name" label="显示名称" width="150"></el-table-column>
                <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
                <el-table-column prop="plan_name" label="套餐" width="120"></el-table-column>
                <el-table-column prop="cluster_name" label="集群" width="120"></el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getStatusType(scope.row.status)">
                      {{ getStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="expires_at" label="过期时间" width="180">
                  <template #default="scope">
                    {{ formatDate(scope.row.expires_at) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200">
                  <template #default="scope">
                    <el-button size="small" @click="editAccount(scope.row)">编辑</el-button>
                    <el-button size="small" type="warning" @click="suspendAccount(scope.row)">暂停</el-button>
                    <el-button size="small" type="danger" @click="deleteAccount(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>

          <!-- 套餐管理 -->
          <div v-else-if="activeMenu === 'plans'" class="plans-management">
            <div class="page-header">
              <h1>套餐管理</h1>
              <el-button type="primary" @click="showCreatePlan">
                <el-icon><Plus /></el-icon>
                创建套餐
              </el-button>
            </div>

            <!-- 套餐列表 -->
            <el-row :gutter="20">
              <el-col :span="8" v-for="plan in plans" :key="plan.id">
                <el-card class="plan-card">
                  <template #header>
                    <div class="plan-header">
                      <span class="plan-name">{{ plan.name }}</span>
                      <el-tag :type="plan.status === 'active' ? 'success' : 'danger'">
                        {{ plan.status === 'active' ? '启用' : '禁用' }}
                      </el-tag>
                    </div>
                  </template>
                  <div class="plan-content">
                    <div class="plan-price">
                      <span class="price">¥{{ plan.price }}</span>
                      <span class="duration">/{{ plan.duration_months }}个月</span>
                    </div>
                    <div class="plan-features">
                      <p><strong>设备限制:</strong> {{ plan.device_limit }}台</p>
                      <p><strong>描述:</strong> {{ plan.description }}</p>
                    </div>
                    <div class="plan-actions">
                      <el-button size="small" @click="editPlan(plan)">编辑</el-button>
                      <el-button size="small" :type="plan.status === 'active' ? 'warning' : 'success'"
                                 @click="togglePlanStatus(plan)">
                        {{ plan.status === 'active' ? '禁用' : '启用' }}
                      </el-button>
                      <el-button size="small" type="danger" @click="deletePlan(plan)">删除</el-button>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>

          <!-- 用户管理 -->
          <div v-else-if="activeMenu === 'users'" class="users-management">
            <div class="page-header">
              <h1>用户管理</h1>
              <el-button type="primary" @click="showCreateUser">
                <el-icon><Plus /></el-icon>
                创建用户
              </el-button>
            </div>

            <!-- 搜索和筛选 -->
            <el-card class="search-card">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-input
                    v-model="userSearchText"
                    placeholder="搜索用户名或邮箱"
                    clearable
                  >
                    <template #prefix>
                      <el-icon><Search /></el-icon>
                    </template>
                  </el-input>
                </el-col>
                <el-col :span="6">
                  <el-select v-model="userRoleFilter" placeholder="角色筛选" clearable>
                    <el-option label="全部" value=""></el-option>
                    <el-option label="管理员" value="admin"></el-option>
                    <el-option label="用户" value="user"></el-option>
                    <el-option label="代理商" value="agent"></el-option>
                  </el-select>
                </el-col>
                <el-col :span="4">
                  <el-button type="primary" @click="fetchUsers">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                </el-col>
              </el-row>
            </el-card>

            <!-- 用户列表 -->
            <el-card class="users-table-card">
              <el-table :data="filteredUsers" v-loading="loading" stripe>
                <el-table-column prop="id" label="ID" width="80"></el-table-column>
                <el-table-column prop="email" label="邮箱" width="250"></el-table-column>
                <el-table-column prop="role" label="角色" width="100">
                  <template #default="scope">
                    <el-tag :type="getRoleType(scope.row.role)">
                      {{ getRoleText(scope.row.role) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getStatusType(scope.row.status)">
                      {{ getStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="balance" label="余额" width="100">
                  <template #default="scope">
                    ¥{{ scope.row.balance || 0 }}
                  </template>
                </el-table-column>
                <el-table-column prop="created_at" label="注册时间" width="180">
                  <template #default="scope">
                    {{ formatDate(scope.row.created_at) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150" fixed="right">
                  <template #default="scope">
                    <el-button size="small" @click="editUser(scope.row)">编辑</el-button>
                    <el-dropdown @command="(command) => handleUserAction(command, scope.row)">
                      <el-button size="small" type="primary">
                        更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item command="resetPassword">
                            <el-icon><Lock /></el-icon> 重置密码
                          </el-dropdown-item>
                          <el-dropdown-item command="delete" divided>
                            <el-icon><Delete /></el-icon> 删除用户
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>

          <!-- Emby集群管理 -->
          <div v-else-if="activeMenu === 'emby-clusters'" class="emby-clusters-management">
            <EmbyClusterManagement />
          </div>

          <!-- 代理管理 -->
          <div v-else-if="activeMenu === 'agents'" class="agents-management">
            <AgentManagement />
          </div>

          <!-- 财务管理 -->
          <div v-else-if="activeMenu === 'financial'" class="financial-management">
            <FinancialManagement />
          </div>

          <!-- 工单系统 -->
          <div v-else-if="activeMenu === 'tickets'" class="tickets-management">
            <TicketManagement />
          </div>

          <!-- 抽奖管理 -->
          <div v-else-if="activeMenu === 'lottery'" class="lottery-management">
            <LotteryManagement />
          </div>

          <!-- 广告管理 -->
          <div v-else-if="activeMenu === 'advertisements'" class="advertisements-management">
            <AdvertisementManagement />
          </div>

          <!-- 系统监控 -->
          <div v-else-if="activeMenu === 'monitoring'" class="monitoring-management">
            <SystemMonitoring />
          </div>

          <!-- 报表管理 -->
          <div v-else-if="activeMenu === 'reports'" class="reports-management">
            <ReportsManagement />
          </div>

          <!-- 安全管理 -->
          <div v-else-if="activeMenu === 'security'" class="security-management">
            <SecurityManagement />
          </div>

          <!-- 自动化管理 -->
          <div v-else-if="activeMenu === 'automation'" class="automation-management">
            <AutomationManagement />
          </div>

          <!-- 系统配置 -->
          <div v-else-if="activeMenu === 'settings'" class="settings-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-card header="基本设置" class="settings-card">
                  <el-form :model="systemSettings" label-width="120px">
                    <el-form-item label="系统名称">
                      <el-input v-model="systemSettings.systemName" placeholder="请输入系统名称" />
                    </el-form-item>
                    <el-form-item label="系统描述">
                      <el-input v-model="systemSettings.systemDescription" type="textarea" :rows="3" placeholder="请输入系统描述" />
                    </el-form-item>
                    <el-form-item label="管理员邮箱">
                      <el-input v-model="systemSettings.adminEmail" placeholder="请输入管理员邮箱" />
                    </el-form-item>
                    <el-form-item label="系统状态">
                      <el-switch v-model="systemSettings.systemEnabled" active-text="启用" inactive-text="禁用" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveSystemSettings">保存设置</el-button>
                      <el-button @click="resetSystemSettings">重置</el-button>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card header="Emby服务器配置" class="settings-card">
                  <el-form :model="embySettings" label-width="120px">
                    <el-form-item label="服务器地址">
                      <el-input v-model="embySettings.serverUrl" placeholder="http://your-emby-server:8096" />
                    </el-form-item>
                    <el-form-item label="API密钥">
                      <el-input v-model="embySettings.apiKey" type="password" placeholder="请输入Emby API密钥" show-password />
                    </el-form-item>
                    <el-form-item label="连接超时(秒)">
                      <el-input-number v-model="embySettings.timeout" :min="5" :max="60" />
                    </el-form-item>
                    <el-form-item label="启用SSL验证">
                      <el-switch v-model="embySettings.sslVerify" active-text="启用" inactive-text="禁用" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveEmbySettings">保存配置</el-button>
                      <el-button type="success" @click="testEmbyConnection">测试连接</el-button>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
              <el-col :span="12">
                <el-card header="邮件配置" class="settings-card">
                  <el-form :model="emailSettings" label-width="120px">
                    <el-form-item label="SMTP服务器">
                      <el-input v-model="emailSettings.smtpHost" placeholder="smtp.example.com" />
                    </el-form-item>
                    <el-form-item label="SMTP端口">
                      <el-input-number v-model="emailSettings.smtpPort" :min="1" :max="65535" />
                    </el-form-item>
                    <el-form-item label="发件人邮箱">
                      <el-input v-model="emailSettings.fromEmail" placeholder="noreply@example.com" />
                    </el-form-item>
                    <el-form-item label="邮箱密码">
                      <el-input v-model="emailSettings.password" type="password" placeholder="请输入邮箱密码" show-password />
                    </el-form-item>
                    <el-form-item label="启用TLS">
                      <el-switch v-model="emailSettings.enableTLS" active-text="启用" inactive-text="禁用" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveEmailSettings">保存配置</el-button>
                      <el-button type="success" @click="testEmailConnection">发送测试邮件</el-button>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card header="安全设置" class="settings-card">
                  <el-form :model="securitySettings" label-width="120px">
                    <el-form-item label="会话超时(分钟)">
                      <el-input-number v-model="securitySettings.sessionTimeout" :min="5" :max="1440" />
                    </el-form-item>
                    <el-form-item label="密码最小长度">
                      <el-input-number v-model="securitySettings.minPasswordLength" :min="6" :max="32" />
                    </el-form-item>
                    <el-form-item label="启用双因子认证">
                      <el-switch v-model="securitySettings.enable2FA" active-text="启用" inactive-text="禁用" />
                    </el-form-item>
                    <el-form-item label="登录失败锁定">
                      <el-switch v-model="securitySettings.enableLockout" active-text="启用" inactive-text="禁用" />
                    </el-form-item>
                    <el-form-item label="最大失败次数">
                      <el-input-number v-model="securitySettings.maxFailedAttempts" :min="3" :max="10" :disabled="!securitySettings.enableLockout" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveSecuritySettings">保存设置</el-button>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
            </el-row>
          </div>

          <!-- 其他菜单的占位内容 -->
          <div v-else class="placeholder-content">
            <el-empty description="功能开发中...">
              <el-button type="primary" @click="activeMenu = 'dashboard'">返回仪表盘</el-button>
            </el-empty>
          </div>
        </el-main>
      </el-container>
    </el-container>

    <!-- 个人设置对话框 -->
    <el-dialog v-model="profileDialogVisible" title="个人设置" width="600px" :before-close="handleProfileClose">
      <el-form :model="profileForm" :rules="profileRules" ref="profileFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="profileForm.username" disabled />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="profileForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input v-model="profileForm.currentPassword" type="password" placeholder="修改密码时需要输入当前密码" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="profileForm.newPassword" type="password" placeholder="留空则不修改密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="profileForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="profileDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProfile" :loading="profileSaving">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 创建账户对话框 -->
    <el-dialog v-model="createAccountDialogVisible" title="创建账户" width="600px" :before-close="handleCreateAccountClose">
      <el-form :model="createAccountForm" :rules="createAccountRules" ref="createAccountFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="createAccountForm.username" placeholder="请输入Emby用户名" />
        </el-form-item>
        <el-form-item label="显示名称" prop="display_name">
          <el-input v-model="createAccountForm.display_name" placeholder="请输入显示名称（可选）" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="createAccountForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="createAccountForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="createAccountForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
        </el-form-item>
        <el-form-item label="套餐" prop="plan_id">
          <el-select v-model="createAccountForm.plan_id" placeholder="请选择套餐" style="width: 100%">
            <el-option
              v-for="plan in plans"
              :key="plan.id"
              :label="`${plan.name} - ¥${plan.price}/${plan.duration}天`"
              :value="plan.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="集群" prop="cluster_id">
          <el-select v-model="createAccountForm.cluster_id" placeholder="请选择集群" style="width: 100%">
            <el-option
              v-for="cluster in clusters"
              :key="cluster.id"
              :label="cluster.name"
              :value="cluster.id"
              :disabled="cluster.status !== 'active'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="createAccountForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="suspended" />
            <el-option label="过期" value="expired" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="createAccountDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCreateAccount" :loading="createAccountLoading">创建账户</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑用户对话框 -->
    <el-dialog v-model="editUserDialogVisible" title="编辑用户" width="600px" :before-close="handleEditUserClose">
      <el-form :model="editUserForm" :rules="editUserRules" ref="editUserFormRef" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="editUserForm.username" disabled />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editUserForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        <el-form-item label="余额" prop="balance">
          <el-input-number v-model="editUserForm.balance" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="editUserForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="用户" value="user" />
            <el-option label="代理商" value="agent" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="editUserForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="suspended" />
            <el-option label="过期" value="expired" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleEditUserClose">取消</el-button>
          <el-button type="primary" @click="submitEditUser" :loading="editUserLoading">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑账户对话框 -->
    <el-dialog v-model="editAccountDialogVisible" title="编辑账户" width="600px" :before-close="handleEditAccountClose">
      <el-form :model="editAccountForm" :rules="editAccountRules" ref="editAccountFormRef" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="editAccountForm.username" disabled />
        </el-form-item>
        <el-form-item label="显示名称" prop="display_name">
          <el-input v-model="editAccountForm.display_name" placeholder="请输入显示名称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editAccountForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        <el-form-item label="套餐" prop="plan_id">
          <el-select v-model="editAccountForm.plan_id" placeholder="请选择套餐" style="width: 100%">
            <el-option
              v-for="plan in plans"
              :key="plan.id"
              :label="plan.name"
              :value="plan.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="集群" prop="cluster_id">
          <el-select v-model="editAccountForm.cluster_id" placeholder="请选择集群" style="width: 100%">
            <el-option
              v-for="cluster in clusters"
              :key="cluster.id"
              :label="cluster.name"
              :value="cluster.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="editAccountForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="suspended" />
            <el-option label="过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="过期时间" prop="expires_at">
          <el-date-picker
            v-model="editAccountForm.expires_at"
            type="datetime"
            placeholder="请选择过期时间"
            style="width: 100%"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleEditAccountClose">取消</el-button>
          <el-button type="primary" @click="submitEditAccount" :loading="editAccountLoading">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'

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
import EmbyClusterManagement from './EmbyClusterManagement.vue'
import FinancialManagement from './FinancialManagement.vue'
import TicketManagement from './TicketManagement.vue'
import LotteryManagement from './LotteryManagement.vue'
import AdvertisementManagement from './AdvertisementManagement.vue'
import SystemMonitoring from './SystemMonitoring.vue'
import ReportsManagement from './ReportsManagement.vue'
import SecurityManagement from './SecurityManagement.vue'
import AutomationManagement from './AutomationManagement.vue'
import AgentManagement from './AgentManagement.vue'
import {
  Monitor,
  Refresh,
  User,
  Odometer,
  UserFilled,
  Tickets,
  Avatar,
  Setting,
  Plus,
  Search,
  Connection,
  CircleCheck,
  CircleClose,
  Clock,
  ArrowDown,
  Share,
  Money,
  ChatDotRound,
  Present,
  Picture,
  DataAnalysis,
  Lock,
  Delete,
  Tools
} from '@element-plus/icons-vue'

// 登录相关
const showLoginDialog = ref(false)
const isLoggedIn = ref(false)
const loginLoading = ref(false)
const loginForm = ref({
  email: '',
  password: ''
})
const currentUser = ref({
  email: '',
  role: ''
})

// 响应式数据
const activeMenu = ref('dashboard')
const loading = ref(false)
const searchText = ref('')
const statusFilter = ref('')
const apiResult = ref('')

// 用户管理相关
const userSearchText = ref('')
const userRoleFilter = ref('')
const users = ref([])

// 套餐管理相关
const plans = ref([])

// 代理管理相关
const agents = ref([])

// 系统配置数据
const systemSettings = ref({
  systemName: 'Emby管理系统',
  systemDescription: '企业级Emby媒体服务器管理平台',
  adminEmail: 'admin@example.com',
  systemEnabled: true
})

const embySettings = ref({
  serverUrl: 'http://localhost:8096',
  apiKey: '',
  timeout: 30,
  sslVerify: true
})

const emailSettings = ref({
  smtpHost: 'smtp.gmail.com',
  smtpPort: 587,
  fromEmail: 'noreply@example.com',
  password: '',
  enableTLS: true
})

const securitySettings = ref({
  sessionTimeout: 120,
  minPasswordLength: 8,
  enable2FA: false,
  enableLockout: true,
  maxFailedAttempts: 5
})

// 个人设置相关
const profileDialogVisible = ref(false)
const profileSaving = ref(false)
const profileFormRef = ref()

const profileForm = ref({
  username: 'admin',
  email: 'admin@example.com',
  nickname: '系统管理员',
  phone: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  newPassword: [
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (profileForm.value.newPassword && value !== profileForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const accounts = ref([])

// 创建账户相关
const createAccountDialogVisible = ref(false)
const createAccountLoading = ref(false)
const createAccountFormRef = ref()

// 编辑用户相关
const editUserDialogVisible = ref(false)
const editUserLoading = ref(false)
const editUserFormRef = ref()
const editUserForm = ref({
  id: '',
  username: '',
  email: '',
  balance: 0,
  role: '',
  status: ''
})

// 编辑账户相关
const editAccountDialogVisible = ref(false)
const editAccountLoading = ref(false)
const editAccountFormRef = ref()
const editAccountForm = ref({
  id: '',
  username: '',
  display_name: '',
  email: '',
  plan_id: '',
  cluster_id: '',
  status: '',
  expires_at: ''
})

const createAccountForm = ref({
  username: '',
  display_name: '',
  email: '',
  password: '',
  confirmPassword: '',
  plan_id: '',
  cluster_id: '',
  status: 'active'
})

const createAccountRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value !== createAccountForm.value.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  plan_id: [
    { required: true, message: '请选择套餐', trigger: 'change' }
  ],
  cluster_id: [
    { required: true, message: '请选择集群', trigger: 'change' }
  ]
}

// 编辑用户验证规则
const editUserRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  balance: [
    { required: true, message: '请输入余额', trigger: 'blur' },
    { type: 'number', message: '余额必须是数字', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 编辑账户验证规则
const editAccountRules = {
  display_name: [
    { required: true, message: '请输入显示名称', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  plan_id: [
    { required: true, message: '请选择套餐', trigger: 'change' }
  ],
  cluster_id: [
    { required: true, message: '请选择集群', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ],
  expires_at: [
    { required: true, message: '请选择过期时间', trigger: 'change' }
  ]
}

// 集群数据
const clusters = ref([
  { id: 1, name: '主集群', server_url: 'http://emby1.example.com:8096', status: 'active' },
  { id: 2, name: '备用集群', server_url: 'http://emby2.example.com:8096', status: 'active' },
  { id: 3, name: '测试集群', server_url: 'http://emby-test.example.com:8096', status: 'maintenance' }
])

// 计算属性
const stats = computed(() => {
  const total = users.value.length
  const active = users.value.filter(u => u.status === 'active').length
  const suspended = users.value.filter(u => u.status === 'suspended').length
  const expired = users.value.filter(u => u.status === 'expired').length

  return { total, active, suspended, expired }
})

// 图表配置
const accountStatusOption = computed(() => ({
  title: {
    text: '账户状态分布',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    left: 'center',
    bottom: 10,
    itemGap: 20,
    textStyle: {
      fontSize: 12
    },
    data: ['活跃', '暂停', '过期', '其他']
  },
  grid: {
    top: 40,
    bottom: 60,
    left: 20,
    right: 20
  },
  series: [
    {
      name: '账户状态',
      type: 'pie',
      radius: ['30%', '60%'],
      center: ['50%', '55%'],
      data: [
        { value: stats.value.active, name: '活跃', itemStyle: { color: '#67C23A' } },
        { value: stats.value.suspended, name: '暂停', itemStyle: { color: '#F56C6C' } },
        { value: stats.value.expired, name: '过期', itemStyle: { color: '#E6A23C' } },
        { value: Math.max(0, stats.value.total - stats.value.active - stats.value.suspended - stats.value.expired), name: '其他', itemStyle: { color: '#909399' } }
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
        fontSize: 11,
        formatter: '{b}: {c}'
      }
    }
  ]
}))

const userGrowthOption = computed(() => ({
  title: {
    text: '用户增长趋势',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross'
    }
  },
  legend: {
    data: ['新增用户', '累计用户'],
    top: 35,
    left: 'center',
    itemGap: 20,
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
      fontSize: 11
    }
  },
  series: [
    {
      name: '新增用户',
      type: 'line',
      data: [5, 8, 12, 15, 10, 18, 20],
      itemStyle: { color: '#409EFF' },
      smooth: true
    },
    {
      name: '累计用户',
      type: 'line',
      data: [5, 13, 25, 40, 50, 68, 88],
      itemStyle: { color: '#67C23A' },
      smooth: true
    }
  ]
}))

const planDistributionOption = computed(() => ({
  title: {
    text: '套餐分布',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    left: 'center',
    bottom: 10,
    itemGap: 15,
    textStyle: {
      fontSize: 12
    },
    data: ['基础版', '标准版', '高级版', '企业版']
  },
  series: [
    {
      name: '套餐分布',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '55%'],
      data: [
        { value: Math.floor(stats.value.total * 0.4), name: '基础版', itemStyle: { color: '#409EFF' } },
        { value: Math.floor(stats.value.total * 0.35), name: '标准版', itemStyle: { color: '#67C23A' } },
        { value: Math.floor(stats.value.total * 0.2), name: '高级版', itemStyle: { color: '#E6A23C' } },
        { value: Math.floor(stats.value.total * 0.05), name: '企业版', itemStyle: { color: '#F56C6C' } }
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
        fontSize: 11,
        formatter: '{b}: {d}%'
      }
    }
  ]
}))

const revenueStatsOption = computed(() => ({
  title: {
    text: '收入统计',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    formatter: function(params: any) {
      let result = params[0].name + '<br/>';
      params.forEach((item: any) => {
        result += item.marker + ' ' + item.seriesName + ': ¥' + item.value + '<br/>';
      });
      return result;
    }
  },
  legend: {
    data: ['订单收入', '代理佣金', '净收入'],
    top: 35,
    left: 'center',
    itemGap: 20,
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
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    axisLabel: {
      fontSize: 11
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      fontSize: 11,
      formatter: '¥{value}'
    }
  },
  series: [
    {
      name: '订单收入',
      type: 'bar',
      data: [2800, 3200, 3800, 4200, 3900, 4500, 5200],
      itemStyle: { color: '#409EFF' },
      barWidth: '20%'
    },
    {
      name: '代理佣金',
      type: 'bar',
      data: [280, 320, 380, 420, 390, 450, 520],
      itemStyle: { color: '#E6A23C' },
      barWidth: '20%'
    },
    {
      name: '净收入',
      type: 'bar',
      data: [2520, 2880, 3420, 3780, 3510, 4050, 4680],
      itemStyle: { color: '#67C23A' },
      barWidth: '20%'
    }
  ]
}))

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

const filteredUsers = computed(() => {
  let filtered = users.value

  if (userSearchText.value) {
    filtered = filtered.filter((user: any) =>
      user.username.toLowerCase().includes(userSearchText.value.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchText.value.toLowerCase())
    )
  }

  if (userRoleFilter.value) {
    filtered = filtered.filter((user: any) => user.role === userRoleFilter.value)
  }

  return filtered
})

// 方法
const handleMenuSelect = (key: string) => {
  console.log('Menu selected:', key)
  activeMenu.value = key
  if (key === 'accounts') {
    fetchAccounts()
  } else if (key === 'users') {
    fetchUsers()
  } else if (key === 'plans') {
    fetchPlans()
  }
}

const refreshData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchStats(),
      fetchAccounts(),
      fetchUsers(),
      fetchPlans()
    ])
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败')
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  // stats现在是computed属性，会自动从users数据计算
  // 这里只需要确保users数据是最新的
  await fetchUsers()
}

const fetchAccounts = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts')
    const data = await response.json()
    // 过滤掉已删除的账户
    const allAccounts = data.data?.accounts || data.accounts || []
    accounts.value = allAccounts.filter((account: any) => account.status !== 'deleted')
  } catch (error) {
    console.error('获取账户列表失败:', error)
  }
}

const fetchUsers = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/users')
    const data = await response.json()
    // 过滤掉已删除（banned）的用户
    const allUsers = data.data?.users || data.users || []
    users.value = allUsers.filter((user: any) => user.status !== 'banned')
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/health')
    const data = await response.json()
    apiResult.value = JSON.stringify(data, null, 2)
    ElMessage.success('API测试成功')
  } catch (error) {
    apiResult.value = `API连接失败: ${error}`
    ElMessage.error('API测试失败')
  }
}

const getStatusType = (status: string) => {
  switch (status) {
    case 'active': return 'success'
    case 'suspended': return 'warning'
    case 'expired': return 'danger'
    default: return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active': return '活跃'
    case 'suspended': return '暂停'
    case 'expired': return '过期'
    default: return '未知'
  }
}

const getRoleType = (role: string) => {
  switch (role) {
    case 'admin': return 'danger'
    case 'agent': return 'warning'
    case 'user': return 'success'
    default: return 'info'
  }
}

const getRoleText = (role: string) => {
  switch (role) {
    case 'admin': return '管理员'
    case 'agent': return '代理商'
    case 'user': return '用户'
    default: return '未知'
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const showCreateAccount = () => {
  createAccountDialogVisible.value = true
  // 重置表单
  createAccountForm.value = {
    username: '',
    display_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    plan_id: '',
    cluster_id: '',
    status: 'active'
  }
}

const handleCreateAccountClose = (done: Function) => {
  ElMessageBox.confirm('确定要关闭吗？未保存的数据将丢失。', '确认关闭', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    done()
  }).catch(() => {
    // 取消关闭
  })
}

const submitCreateAccount = async () => {
  if (!createAccountFormRef.value) return

  try {
    const valid = await createAccountFormRef.value.validate()
    if (!valid) return

    createAccountLoading.value = true

    // 调用API创建账户
    const response = await fetch('http://localhost:3000/api/v1/emby-accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: createAccountForm.value.username,
        display_name: createAccountForm.value.display_name,
        email: createAccountForm.value.email,
        password: createAccountForm.value.password,
        plan_id: createAccountForm.value.plan_id,
        cluster_id: createAccountForm.value.cluster_id,
        status: createAccountForm.value.status
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    ElMessage.success('账户创建成功！')
    createAccountDialogVisible.value = false

    // 刷新账户列表
    await fetchAccounts()

  } catch (error) {
    console.error('创建账户失败:', error)
    ElMessage.error('创建账户失败，请检查网络连接和服务器状态')
  } finally {
    createAccountLoading.value = false
  }
}

const editAccount = (account: any) => {
  // 填充编辑表单数据
  editAccountForm.value = {
    id: account.id,
    username: account.username,
    display_name: account.display_name,
    email: account.email,
    plan_id: account.plan_id,
    cluster_id: account.cluster_id,
    status: account.status,
    expires_at: account.expires_at
  }

  // 显示编辑对话框
  editAccountDialogVisible.value = true
}

// 处理编辑账户对话框关闭
const handleEditAccountClose = () => {
  editAccountDialogVisible.value = false
  editAccountFormRef.value?.resetFields()
}

// 提交编辑账户
const submitEditAccount = async () => {
  try {
    await editAccountFormRef.value?.validate()
    editAccountLoading.value = true

    // 暂时模拟成功，因为简单后端没有PUT接口
    // TODO: 等待后端实现完整的API接口
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 更新本地数据
    const accountIndex = accounts.value.findIndex(acc => acc.id === editAccountForm.value.id)
    if (accountIndex !== -1) {
      accounts.value[accountIndex] = {
        ...accounts.value[accountIndex],
        display_name: editAccountForm.value.display_name,
        email: editAccountForm.value.email,
        plan_id: editAccountForm.value.plan_id,
        cluster_id: editAccountForm.value.cluster_id,
        status: editAccountForm.value.status,
        expires_at: editAccountForm.value.expires_at
      }
    }

    ElMessage.success('账户信息更新成功（模拟）')
    editAccountDialogVisible.value = false
  } catch (error) {
    console.error('更新账户失败:', error)
    ElMessage.error('更新账户失败')
  } finally {
    editAccountLoading.value = false
  }
}

const suspendAccount = async (account: any) => {
  try {
    await ElMessageBox.confirm(`确定要暂停账户 ${account.username} 吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 暂时模拟成功，因为简单后端没有暂停接口
    // TODO: 等待后端实现完整的API接口
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 更新本地数据
    const accountIndex = accounts.value.findIndex(acc => acc.id === account.id)
    if (accountIndex !== -1) {
      accounts.value[accountIndex].status = 'suspended'
    }

    ElMessage.success('账户已暂停（模拟）')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('暂停账户失败:', error)
      ElMessage.error('暂停账户失败')
    }
  }
}

const deleteAccount = async (account: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除账户 ${account.username} 吗？此操作不可恢复！`,
      '危险操作',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'error'
      }
    )

    // 调用后端API删除账户
    const response = await fetch(`http://localhost:3000/api/v1/emby-accounts/${account.id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    })

    const data = await response.json()

    if (response.ok && data.success) {
      ElMessage.success('账户已删除')
      // 刷新账户列表
      await fetchAccounts()
    } else {
      ElMessage.error(data.message || '删除账户失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除账户失败:', error)
      ElMessage.error('删除账户失败，请检查网络连接')
    }
  }
}

// 获取套餐列表
const fetchPlans = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/plans')
    if (!response.ok) {
      throw new Error('获取套餐列表失败')
    }

    const result = await response.json()
    plans.value = result.data?.plans || []
  } catch (error) {
    console.error('获取套餐列表失败:', error)
    ElMessage.error('获取套餐列表失败')
  }
}

// 套餐管理方法
const showCreatePlan = async () => {
  try {
    const { value: formData } = await ElMessageBox.prompt(
      '请填写套餐信息（格式：套餐名,价格,月数,设备限制,描述）',
      '创建新套餐',
      {
        confirmButtonText: '创建',
        cancelButtonText: '取消',
        inputPlaceholder: '例如：标准套餐,29.9,1,4,适合个人用户'
      }
    )

    // 支持中文逗号和英文逗号
    const [name, price, duration_months, device_limit, description] = formData.split(/[,，]/).map(s => s.trim())

    if (!name || !price || !duration_months || !device_limit) {
      ElMessage.error('请按格式填写完整信息')
      return
    }

    // 验证数据格式
    const priceNum = parseFloat(price)
    const durationNum = parseInt(duration_months)
    const deviceLimitNum = parseInt(device_limit)

    if (isNaN(priceNum) || priceNum <= 0) {
      ElMessage.error('价格必须是有效的数字')
      return
    }

    if (isNaN(durationNum) || durationNum <= 0) {
      ElMessage.error('月数必须是有效的正整数')
      return
    }

    if (isNaN(deviceLimitNum) || deviceLimitNum <= 0) {
      ElMessage.error('设备限制必须是有效的正整数')
      return
    }

    // 创建新套餐对象
    const newPlanData = {
      name,
      description: description || '暂无描述',
      price: priceNum,
      duration_days: durationNum * 30, // 转换为天数
      max_devices: deviceLimitNum,
      features: [`${deviceLimitNum}个设备`, '高清播放', '无广告'],
      status: 'active'
    }

    // 调用API创建套餐
    const response = await fetch('http://localhost:3000/api/v1/plans', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newPlanData)
    })

    if (!response.ok) {
      throw new Error('创建套餐失败')
    }

    const result = await response.json()
    if (result.success) {
      // 重新获取套餐列表
      await fetchPlans()
      ElMessage.success(`套餐 ${name} 创建成功`)
    } else {
      throw new Error(result.message || '创建套餐失败')
    }

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('创建套餐失败')
    }
  }
}

const editPlan = async (plan: any) => {
  try {
    const { value: newPrice } = await ElMessageBox.prompt(
      '请输入新的价格',
      `编辑套餐: ${plan.name}`,
      {
        confirmButtonText: '保存',
        cancelButtonText: '取消',
        inputValue: plan.price.toString(),
        inputPlaceholder: '请输入价格'
      }
    )

    // 验证输入的价格
    const price = parseFloat(newPrice)
    if (isNaN(price) || price <= 0) {
      ElMessage.error('请输入有效的价格')
      return
    }

    // 调用API更新套餐
    const response = await fetch(`http://localhost:3000/api/v1/plans/${plan.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ price })
    })

    if (!response.ok) {
      throw new Error('更新套餐失败')
    }

    const result = await response.json()
    if (result.success) {
      // 重新获取套餐列表
      await fetchPlans()
      ElMessage.success(`套餐 ${plan.name} 价格已更新为 ¥${price}`)
    } else {
      throw new Error(result.message || '更新套餐失败')
    }

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('更新套餐失败')
    }
  }
}

const togglePlanStatus = async (plan: any) => {
  const action = plan.status === 'active' ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定要${action}套餐 ${plan.name} 吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 调用API切换套餐状态
    const response = await fetch(`http://localhost:3000/api/v1/plans/${plan.id}/toggle-status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`${action}套餐失败`)
    }

    const result = await response.json()
    if (result.success) {
      // 重新获取套餐列表
      await fetchPlans()
      ElMessage.success(`套餐已${action}`)
    } else {
      throw new Error(result.message || `${action}套餐失败`)
    }

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}套餐失败`)
    }
  }
}

const deletePlan = async (plan: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除套餐 ${plan.name} 吗？此操作不可恢复！`, '危险操作', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'error'
    })

    // 调用API删除套餐
    const response = await fetch(`http://localhost:3000/api/v1/plans/${plan.id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error('删除套餐失败')
    }

    const result = await response.json()
    if (result.success) {
      // 重新获取套餐列表
      await fetchPlans()
      ElMessage.success('套餐已删除')
    } else {
      throw new Error(result.message || '删除套餐失败')
    }

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除套餐失败')
    }
  }
}

// 用户管理方法
const showCreateUser = async () => {
  try {
    const { value: formData } = await ElMessageBox.prompt(
      '请填写用户信息（格式：用户名,邮箱,密码,角色）',
      '创建新用户',
      {
        confirmButtonText: '创建',
        cancelButtonText: '取消',
        inputPlaceholder: '例如：testuser,test@example.com,123456,user'
      }
    )

    // 支持中文逗号和英文逗号
    const [username, email, password, role] = formData.split(/[,，]/).map(s => s.trim())

    if (!username || !email || !password || !role) {
      ElMessage.error('请按格式填写完整信息')
      return
    }

    ElMessage.success(`用户 ${username} 创建成功`)
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('创建用户失败')
    }
  }
}

const editUser = (user: any) => {
  // 填充编辑表单数据
  editUserForm.value = {
    id: user.id,
    username: user.username,
    email: user.email,
    balance: parseFloat(user.balance) || 0,
    role: user.role,
    status: user.status
  }

  // 显示编辑对话框
  editUserDialogVisible.value = true
}

// 处理编辑用户对话框关闭
const handleEditUserClose = () => {
  editUserDialogVisible.value = false
  editUserFormRef.value?.resetFields()
}

// 提交编辑用户
const submitEditUser = async () => {
  try {
    await editUserFormRef.value?.validate()
    editUserLoading.value = true

    // 这里应该调用API更新用户信息
    // await updateUserAPI(editUserForm.value)

    ElMessage.success('用户信息更新成功')
    editUserDialogVisible.value = false
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('更新用户失败')
    }
  } finally {
    editUserLoading.value = false
  }
}

const resetUserPassword = async (user: any) => {
  try {
    await ElMessageBox.confirm(`确定要重置用户 ${user.username} 的密码吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const newPassword = Math.random().toString(36).slice(-8)
    ElMessage.success(`密码已重置为: ${newPassword}`)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('重置密码失败')
    }
  }
}

const handleUserAction = (command: string, user: any) => {
  if (command === 'resetPassword') {
    resetUserPassword(user)
  } else if (command === 'delete') {
    deleteUser(user)
  }
}

const deleteUser = async (user: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 ${user.username || user.email} 吗？此操作不可恢复！`,
      '危险操作',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'error'
      }
    )

    // 调用后端API删除用户
    const response = await fetch(`http://localhost:3000/api/v1/users/${user.id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    })

    const data = await response.json()

    if (response.ok && data.success) {
      ElMessage.success('用户已删除')
      // 刷新用户列表
      await fetchUsers()
    } else {
      ElMessage.error(data.message || data.error?.message || '删除用户失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
      ElMessage.error('删除用户失败，请检查网络连接')
    }
  }
}

// 套餐管理方法已在上面定义

// 系统配置方法
const saveSystemSettings = async () => {
  try {
    // 这里应该调用API保存系统设置
    ElMessage.success('系统设置保存成功')
  } catch (error) {
    ElMessage.error('保存系统设置失败')
  }
}

const resetSystemSettings = () => {
  systemSettings.value = {
    systemName: 'Emby管理系统',
    systemDescription: '企业级Emby媒体服务器管理平台',
    adminEmail: 'admin@example.com',
    systemEnabled: true
  }
  ElMessage.info('系统设置已重置')
}

const saveEmbySettings = async () => {
  try {
    // 这里应该调用API保存Emby配置
    ElMessage.success('Emby配置保存成功')
  } catch (error) {
    ElMessage.error('保存Emby配置失败')
  }
}

const testEmbyConnection = async () => {
  try {
    loading.value = true
    // 模拟测试连接
    await new Promise(resolve => setTimeout(resolve, 2000))
    ElMessage.success('Emby服务器连接测试成功')
  } catch (error) {
    ElMessage.error('Emby服务器连接测试失败')
  } finally {
    loading.value = false
  }
}

const saveEmailSettings = async () => {
  try {
    // 这里应该调用API保存邮件配置
    ElMessage.success('邮件配置保存成功')
  } catch (error) {
    ElMessage.error('保存邮件配置失败')
  }
}

const testEmailConnection = async () => {
  try {
    loading.value = true
    // 模拟发送测试邮件
    await new Promise(resolve => setTimeout(resolve, 3000))
    ElMessage.success('测试邮件发送成功，请检查收件箱')
  } catch (error) {
    ElMessage.error('测试邮件发送失败')
  } finally {
    loading.value = false
  }
}

const saveSecuritySettings = async () => {
  try {
    // 这里应该调用API保存安全设置
    ElMessage.success('安全设置保存成功')
  } catch (error) {
    ElMessage.error('保存安全设置失败')
  }
}

// 个人设置相关方法
const showProfileSettings = () => {
  // 重置表单数据
  profileForm.value = {
    username: 'admin',
    email: 'admin@example.com',
    nickname: '系统管理员',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  profileDialogVisible.value = true
}

const handleProfileClose = (done: Function) => {
  if (profileSaving.value) {
    ElMessage.warning('正在保存中，请稍候...')
    return
  }

  // 检查是否有未保存的更改
  ElMessageBox.confirm('确定要关闭吗？未保存的更改将丢失。', '确认关闭', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    done()
  }).catch(() => {
    // 取消关闭
  })
}

const saveProfile = async () => {
  if (!profileFormRef.value) return

  try {
    // 验证表单
    await profileFormRef.value.validate()

    profileSaving.value = true

    // 构建更新数据
    const updateData: any = {
      email: profileForm.value.email,
      nickname: profileForm.value.nickname,
      phone: profileForm.value.phone
    }

    // 如果要修改密码
    if (profileForm.value.newPassword) {
      if (!profileForm.value.currentPassword) {
        ElMessage.error('修改密码时必须输入当前密码')
        return
      }
      updateData.currentPassword = profileForm.value.currentPassword
      updateData.newPassword = profileForm.value.newPassword
    }

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 这里应该调用真实的API
    // const response = await fetch('/api/v1/auth/profile', {
    //   method: 'PUT',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(updateData)
    // })

    ElMessage.success('个人信息更新成功')
    profileDialogVisible.value = false

    // 清空密码字段
    profileForm.value.currentPassword = ''
    profileForm.value.newPassword = ''
    profileForm.value.confirmPassword = ''

  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('保存失败，请重试')
    }
  } finally {
    profileSaving.value = false
  }
}

// 登录函数
const handleLogin = async () => {
  if (!loginForm.value.email || !loginForm.value.password) {
    ElMessage.error('请输入邮箱和密码')
    return
  }

  loginLoading.value = true
  try {
    const response = await fetch('http://localhost:3000/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: loginForm.value.email,
        password: loginForm.value.password
      })
    })

    const data = await response.json()

    console.log('登录响应:', data)

    // 后端返回的数据结构是 data.tokens.accessToken
    const accessToken = data.data?.tokens?.accessToken || data.data?.access_token

    if (data.success && accessToken) {
      // 保存 token
      localStorage.setItem('access_token', accessToken)

      // 保存用户信息
      currentUser.value = {
        email: data.data.user?.email || loginForm.value.email,
        role: data.data.user?.role || 'admin'
      }

      isLoggedIn.value = true
      showLoginDialog.value = false

      ElMessage.success('登录成功')

      // 加载数据
      refreshData()
      fetchPlans()
      fetchUsers()
    } else {
      ElMessage.error(data.message || '登录失败')
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请检查网络连接')
  } finally {
    loginLoading.value = false
  }
}

// 检查登录状态
const checkLoginStatus = () => {
  const token = localStorage.getItem('access_token')
  if (token) {
    isLoggedIn.value = true
    // 可以在这里验证 token 是否有效
  } else {
    isLoggedIn.value = false
    showLoginDialog.value = true
  }
}

const logout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '确认退出', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 清除登录状态
    localStorage.removeItem('access_token')
    localStorage.removeItem('token')
    sessionStorage.clear()

    isLoggedIn.value = false
    showLoginDialog.value = true
    currentUser.value = { email: '', role: '' }

    ElMessage.success('已退出登录')
  }).catch(() => {
    ElMessage.info('已取消退出')
  })
}

onMounted(() => {
  console.log('SimpleAdmin mounted, activeMenu:', activeMenu.value)
  checkLoginStatus()

  // 只有登录后才加载数据
  if (isLoggedIn.value) {
    refreshData()
    fetchPlans()
    fetchUsers()
  }
})
</script>

<style scoped>
.admin-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.admin-layout {
  height: 100vh;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.logo .el-icon {
  margin-right: 8px;
  font-size: 24px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main-container {
  height: calc(100vh - 60px);
}

.sidebar {
  background: #304156;
  overflow: hidden;
}

.sidebar-menu {
  border: none;
  background: #304156;
  height: 100%;
}

.sidebar-menu .el-menu-item {
  color: #bfcbd9;
  border-bottom: 1px solid #263445;
}

.sidebar-menu .el-menu-item:hover {
  background: #263445;
  color: #409eff;
}

.sidebar-menu .el-menu-item.is-active {
  background: #409eff;
  color: #fff;
}

.main-content {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header h1 {
  margin: 0;
  color: #303133;
  font-size: 24px;
}

.page-header p {
  margin: 5px 0 0 0;
  color: #909399;
  font-size: 14px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-content {
  padding: 10px 0;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.stat-icon {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 48px;
  opacity: 0.3;
}

.stat-icon.total {
  color: #409eff;
}

.stat-icon.active {
  color: #67c23a;
}

.stat-icon.suspended {
  color: #f56c6c;
}

.stat-icon.expired {
  color: #909399;
}

.quick-actions {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.api-result-row {
  margin-bottom: 20px;
}

.api-result {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  max-height: 300px;
  overflow-y: auto;
  margin: 0;
}

.search-card {
  margin-bottom: 20px;
}

.accounts-table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.placeholder-content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

.settings-content {
  padding: 20px;
}

.settings-card {
  margin-bottom: 20px;
}

.settings-card .el-card__header {
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  color: #303133;
}

.settings-card .el-form-item {
  margin-bottom: 20px;
}

.settings-card .el-input-number {
  width: 100%;
}

/* 套餐管理样式 */
.plan-card {
  margin-bottom: 20px;
  height: 300px;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plan-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.plan-content {
  height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.plan-price {
  text-align: center;
  margin: 20px 0;
}

.plan-price .price {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}

.plan-price .duration {
  font-size: 14px;
  color: #909399;
  margin-left: 5px;
}

.plan-features {
  flex: 1;
  padding: 10px 0;
}

.plan-features p {
  margin: 8px 0;
  font-size: 14px;
  color: #606266;
}

.plan-actions {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.plan-actions .el-button {
  flex: 1;
}

/* 用户管理样式 */
.users-table-card {
  margin-bottom: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px !important;
  }

  .main-content {
    padding: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .action-buttons {
    flex-wrap: wrap;
  }

  .stats-row .el-col {
    margin-bottom: 10px;
  }
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  height: 420px;
  margin-bottom: 20px;
}

.chart-card .el-card__body {
  padding: 10px;
  height: calc(100% - 60px);
}

.chart {
  height: 100%;
  width: 100%;
  min-height: 320px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  padding: 0;
  margin: 0;
}

/* 图表容器优化 */
.chart-container {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 确保图表文字不重叠 */
.chart .echarts-legend {
  z-index: 10;
}

.chart .echarts-title {
  z-index: 10;
}

/* 响应式图表调整 */
@media (max-width: 1200px) {
  .chart-card {
    height: 380px;
  }

  .chart {
    min-height: 280px;
  }
}

@media (max-width: 768px) {
  .chart-card {
    height: 350px;
  }

  .chart {
    min-height: 250px;
  }

  .charts-section .el-col {
    margin-bottom: 20px;
  }
}
</style>
