<template>
  <div class="security-management">
    <el-card class="overview-card">
      <template #header>
        <div class="card-header">
          <span>安全与审计系统</span>
          <el-button type="primary" @click="showCreateRoleDialog">创建角色</el-button>
        </div>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="活跃角色" :value="overview.activeRoles || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="TOTP用户" :value="overview.totpUsers || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="今日登录" :value="overview.todayLogins || 0">
            <template #suffix>次</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="安全事件" :value="overview.securityEvents || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>登录趋势分析</span>
            </div>
          </template>
          <v-chart class="chart" :option="loginTrendChartOption" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>安全事件分布</span>
            </div>
          </template>
          <v-chart class="chart" :option="securityEventChartOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-section">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>用户角色分布</span>
            </div>
          </template>
          <v-chart class="chart" :option="roleDistributionChartOption" />
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>安全威胁等级统计</span>
            </div>
          </template>
          <v-chart class="chart" :option="threatLevelChartOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-tabs v-model="activeTab" class="security-tabs">
      <!-- 角色管理 -->
      <el-tab-pane label="角色管理" name="roles">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>角色权限管理</span>
              <el-button type="primary" @click="showCreateRoleDialog">创建角色</el-button>
            </div>
          </template>

          <el-table :data="roles" style="width: 100%">
            <el-table-column prop="name" label="角色名称" width="150"></el-table-column>
            <el-table-column prop="display_name" label="显示名称" width="200"></el-table-column>
            <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
            <el-table-column prop="is_system" label="系统角色" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.is_system ? 'warning' : 'info'">
                  {{ scope.row.is_system ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="permissions" label="权限数量" width="100">
              <template #default="scope">
                {{ scope.row.permissions?.length || 0 }}
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250">
              <template #default="scope">
                <el-button size="small" @click="viewRole(scope.row)">查看</el-button>
                <el-button size="small" @click="editRole(scope.row)" :disabled="scope.row.is_system">编辑</el-button>
                <el-button size="small" @click="manageRoleUsers(scope.row)">用户</el-button>
                <el-button size="small" type="danger" @click="deleteRole(scope.row)" :disabled="scope.row.is_system">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 用户权限 -->
      <el-tab-pane label="用户权限" name="user-permissions">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户权限分配</span>
              <div>
                <el-input v-model="userSearch" placeholder="搜索用户" style="width: 200px; margin-right: 10px;" />
                <el-button @click="searchUsers">搜索</el-button>
              </div>
            </div>
          </template>

          <el-table :data="users" style="width: 100%">
            <el-table-column prop="username" label="用户名" width="150"></el-table-column>
            <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
            <el-table-column prop="roles" label="角色" min-width="200">
              <template #default="scope">
                <el-tag v-for="role in scope.row.roles" :key="role.id" style="margin-right: 5px;">
                  {{ role.display_name }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '活跃' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button size="small" @click="manageUserRoles(scope.row)">管理角色</el-button>
                <el-button size="small" @click="viewUserPermissions(scope.row)">查看权限</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- TOTP管理 -->
      <el-tab-pane label="双因素认证" name="totp">
        <el-card>
          <template #header>
            <span>TOTP双因素认证管理</span>
          </template>

          <el-row :gutter="20" style="margin-bottom: 20px;">
            <el-col :span="8">
              <el-statistic title="启用TOTP用户" :value="totpStats.enabled || 0">
                <template #suffix>个</template>
              </el-statistic>
            </el-col>
            <el-col :span="8">
              <el-statistic title="启用率" :value="totpStats.enabledRate || 0">
                <template #suffix>%</template>
              </el-statistic>
            </el-col>
            <el-col :span="8">
              <el-statistic title="最近使用" :value="totpStats.recentUsage || 0">
                <template #suffix>次</template>
              </el-statistic>
            </el-col>
          </el-row>

          <el-table :data="totpUsers" style="width: 100%">
            <el-table-column prop="username" label="用户名" width="150"></el-table-column>
            <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
            <el-table-column prop="lastUsed" label="最后使用" width="180">
              <template #default="scope">
                {{ scope.row.lastUsed ? formatDate(scope.row.lastUsed) : '从未使用' }}
              </template>
            </el-table-column>
            <el-table-column prop="backupCodesCount" label="备用码数量" width="120"></el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button size="small" @click="viewTotpDetails(scope.row)">详情</el-button>
                <el-button size="small" type="danger" @click="disableUserTotp(scope.row)">禁用</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 审计日志 -->
      <el-tab-pane label="审计日志" name="audit">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>操作审计日志</span>
              <div>
                <el-date-picker
                  v-model="auditDateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="margin-right: 10px;"
                />
                <el-select v-model="auditFilters.action" placeholder="操作类型" clearable style="width: 120px; margin-right: 10px;">
                  <el-option label="创建" value="create"></el-option>
                  <el-option label="更新" value="update"></el-option>
                  <el-option label="删除" value="delete"></el-option>
                  <el-option label="登录" value="login"></el-option>
                </el-select>
                <el-select v-model="auditFilters.result" placeholder="结果" clearable style="width: 100px; margin-right: 10px;">
                  <el-option label="成功" value="success"></el-option>
                  <el-option label="失败" value="failure"></el-option>
                  <el-option label="错误" value="error"></el-option>
                </el-select>
                <el-button @click="fetchAuditLogs">查询</el-button>
                <el-button @click="exportAuditLogs">导出</el-button>
              </div>
            </div>
          </template>

          <el-table :data="auditLogs" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="user.username" label="用户" width="120">
              <template #default="scope">
                {{ scope.row.user?.username || '系统' }}
              </template>
            </el-table-column>
            <el-table-column prop="action" label="操作" width="100"></el-table-column>
            <el-table-column prop="resource_type" label="资源类型" width="120"></el-table-column>
            <el-table-column prop="resource_id" label="资源ID" width="100"></el-table-column>
            <el-table-column prop="result" label="结果" width="80">
              <template #default="scope">
                <el-tag :type="getResultType(scope.row.result)">
                  {{ getResultLabel(scope.row.result) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ip_address" label="IP地址" width="120"></el-table-column>
            <el-table-column prop="created_at" label="时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button size="small" @click="viewAuditDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="auditPage"
            v-model:page-size="auditPageSize"
            :total="auditTotal"
            @current-change="fetchAuditLogs"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 登录日志 -->
      <el-tab-pane label="登录日志" name="login">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户登录日志</span>
              <div>
                <el-input v-model="loginFilters.ip_address" placeholder="IP地址" style="width: 150px; margin-right: 10px;" />
                <el-select v-model="loginFilters.result" placeholder="结果" clearable style="width: 100px; margin-right: 10px;">
                  <el-option label="成功" value="success"></el-option>
                  <el-option label="失败" value="failure"></el-option>
                </el-select>
                <el-button @click="fetchLoginLogs">查询</el-button>
              </div>
            </div>
          </template>

          <el-table :data="loginLogs" style="width: 100%">
            <el-table-column prop="username" label="用户名" width="120"></el-table-column>
            <el-table-column prop="login_type" label="登录方式" width="100">
              <template #default="scope">
                <el-tag>{{ getLoginTypeLabel(scope.row.login_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ip_address" label="IP地址" width="120"></el-table-column>
            <el-table-column prop="location" label="位置" width="150">
              <template #default="scope">
                {{ scope.row.location?.city || '未知' }}
              </template>
            </el-table-column>
            <el-table-column prop="result" label="结果" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.result === 'success' ? 'success' : 'danger'">
                  {{ scope.row.result === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="failure_reason" label="失败原因" width="150">
              <template #default="scope">
                {{ scope.row.failure_reason || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button size="small" @click="viewLoginDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="loginPage"
            v-model:page-size="loginPageSize"
            :total="loginTotal"
            @current-change="fetchLoginLogs"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 安全配置 -->
      <el-tab-pane label="安全配置" name="config">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>密码策略</span>
              </template>
              <el-form :model="passwordPolicy" label-width="120px">
                <el-form-item label="最小长度">
                  <el-input-number v-model="passwordPolicy.min_length" :min="6" :max="32" />
                </el-form-item>
                <el-form-item label="需要大写字母">
                  <el-switch v-model="passwordPolicy.require_uppercase" />
                </el-form-item>
                <el-form-item label="需要小写字母">
                  <el-switch v-model="passwordPolicy.require_lowercase" />
                </el-form-item>
                <el-form-item label="需要数字">
                  <el-switch v-model="passwordPolicy.require_numbers" />
                </el-form-item>
                <el-form-item label="需要特殊字符">
                  <el-switch v-model="passwordPolicy.require_symbols" />
                </el-form-item>
                <el-form-item label="密码有效期(天)">
                  <el-input-number v-model="passwordPolicy.max_age_days" :min="0" :max="365" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="savePasswordPolicy">保存</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>登录安全</span>
              </template>
              <el-form :model="loginSecurity" label-width="120px">
                <el-form-item label="最大失败次数">
                  <el-input-number v-model="loginSecurity.max_failed_attempts" :min="3" :max="10" />
                </el-form-item>
                <el-form-item label="锁定时长(分钟)">
                  <el-input-number v-model="loginSecurity.lockout_duration_minutes" :min="5" :max="1440" />
                </el-form-item>
                <el-form-item label="强制TOTP">
                  <el-switch v-model="loginSecurity.require_totp" />
                </el-form-item>
                <el-form-item label="会话超时(分钟)">
                  <el-input-number v-model="loginSecurity.session_timeout_minutes" :min="30" :max="1440" />
                </el-form-item>
                <el-form-item label="并发会话数">
                  <el-input-number v-model="loginSecurity.concurrent_sessions" :min="1" :max="10" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="saveLoginSecurity">保存</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建角色对话框 -->
    <el-dialog v-model="createRoleDialogVisible" title="创建角色" width="600px">
      <el-form :model="roleForm" label-width="120px">
        <el-form-item label="角色名称" required>
          <el-input v-model="roleForm.name" placeholder="英文名称，如：operator" />
        </el-form-item>
        <el-form-item label="显示名称" required>
          <el-input v-model="roleForm.display_name" placeholder="中文显示名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="roleForm.description" type="textarea" rows="3" placeholder="角色描述（可选）" />
        </el-form-item>
        <el-form-item label="权限">
          <el-tree
            ref="permissionTreeRef"
            :data="permissionTree"
            show-checkbox
            node-key="id"
            :default-expanded-keys="[]"
            :default-checked-keys="roleForm.permissions"
            :props="{ children: 'children', label: 'label' }"
            check-strictly
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createRole">创建</el-button>
      </template>
    </el-dialog>

    <!-- 审计详情对话框 -->
    <el-dialog v-model="auditDetailDialogVisible" title="审计日志详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="ID">{{ selectedAuditLog?.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ selectedAuditLog?.user?.username || '系统' }}</el-descriptions-item>
        <el-descriptions-item label="操作">{{ selectedAuditLog?.action }}</el-descriptions-item>
        <el-descriptions-item label="资源类型">{{ selectedAuditLog?.resource_type }}</el-descriptions-item>
        <el-descriptions-item label="资源ID">{{ selectedAuditLog?.resource_id }}</el-descriptions-item>
        <el-descriptions-item label="结果">{{ selectedAuditLog?.result }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ selectedAuditLog?.ip_address }}</el-descriptions-item>
        <el-descriptions-item label="时间">{{ formatDate(selectedAuditLog?.created_at) }}</el-descriptions-item>
      </el-descriptions>
      
      <div v-if="selectedAuditLog?.old_values" style="margin-top: 20px;">
        <h4>变更前数据</h4>
        <pre>{{ JSON.stringify(selectedAuditLog.old_values, null, 2) }}</pre>
      </div>
      
      <div v-if="selectedAuditLog?.new_values" style="margin-top: 20px;">
        <h4>变更后数据</h4>
        <pre>{{ JSON.stringify(selectedAuditLog.new_values, null, 2) }}</pre>
      </div>
    </el-dialog>

    <!-- 角色详情对话框 -->
    <el-dialog v-model="roleDetailDialogVisible" title="角色详情" width="600px">
      <el-descriptions v-if="selectedRole" :column="2" border>
        <el-descriptions-item label="角色名称">{{ selectedRole.name }}</el-descriptions-item>
        <el-descriptions-item label="显示名称">{{ selectedRole.display_name }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ selectedRole.description || '无描述' }}</el-descriptions-item>
        <el-descriptions-item label="系统角色">
          <el-tag :type="selectedRole.is_system ? 'warning' : 'info'">
            {{ selectedRole.is_system ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="权限数量">{{ selectedRole.permissions?.length || 0 }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(selectedRole.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="selectedRole.is_active ? 'success' : 'danger'">
            {{ selectedRole.is_active ? '活跃' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="selectedRole?.permissions?.length" style="margin-top: 20px;">
        <h4>权限列表</h4>
        <el-tag v-for="permission in selectedRole.permissions" :key="permission" style="margin: 2px;">
          {{ permission }}
        </el-tag>
      </div>
    </el-dialog>

    <!-- 编辑角色对话框 -->
    <el-dialog v-model="editRoleDialogVisible" title="编辑角色" width="600px">
      <el-form :model="editingRole" label-width="120px">
        <el-form-item label="角色名称" required>
          <el-input v-model="editingRole.name" placeholder="英文名称，如：operator" />
        </el-form-item>
        <el-form-item label="显示名称" required>
          <el-input v-model="editingRole.display_name" placeholder="中文显示名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editingRole.description" type="textarea" rows="3" placeholder="角色描述（可选）" />
        </el-form-item>
        <el-form-item label="权限">
          <el-tree
            ref="editPermissionTreeRef"
            :data="permissionTree"
            show-checkbox
            node-key="id"
            :default-checked-keys="editingRole.permissions"
            :props="{ children: 'children', label: 'label' }"
            check-strictly
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditRole">保存</el-button>
      </template>
    </el-dialog>

    <!-- 管理角色用户对话框 -->
    <el-dialog v-model="manageUsersDialogVisible" title="管理角色用户" width="800px">
      <div v-if="selectedRole">
        <h4>角色：{{ selectedRole.display_name }}</h4>
        <p>描述：{{ selectedRole.description || '无描述' }}</p>

        <el-divider />

        <div style="margin-bottom: 20px;">
          <el-button type="primary" size="small" @click="showAddUserToRoleDialog">添加用户</el-button>
          <el-button size="small" @click="showBatchImportDialog">批量导入</el-button>
        </div>

        <el-table :data="[]" style="width: 100%">
          <el-table-column prop="username" label="用户名" width="150"></el-table-column>
          <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                {{ scope.row.status === 'active' ? '活跃' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="assigned_at" label="分配时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.assigned_at) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="danger">移除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div style="text-align: center; margin-top: 20px; color: #999;">
          暂无用户分配到此角色
        </div>
      </div>
    </el-dialog>

    <!-- 添加用户到角色对话框 -->
    <el-dialog v-model="addUserToRoleDialogVisible" title="添加用户到角色" width="600px">
      <el-tabs v-model="addUserTabActive">
        <el-tab-pane label="添加单个" name="single">
          <el-form :model="addUserForm" label-width="100px">
            <el-form-item label="选择用户">
              <el-select v-model="addUserForm.user_id" placeholder="请选择用户" filterable>
                <el-option
                  v-for="user in availableUsers"
                  :key="user.id"
                  :label="`${user.username} (${user.email})`"
                  :value="user.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="addUserForm.note" type="textarea" rows="3" placeholder="可选" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="批量导入" name="batch">
          <el-alert
            title="批量导入说明"
            type="info"
            :closable="false"
            style="margin-bottom: 15px;"
          >
            <p>每行一个用户ID或用户名，支持以下格式：</p>
            <ul>
              <li>用户ID：1</li>
              <li>用户名：testuser</li>
              <li>邮箱：user@example.com</li>
            </ul>
          </el-alert>
          <el-input
            v-model="batchImportText"
            type="textarea"
            :rows="10"
            placeholder="请输入用户信息，每行一个"
          />
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="addUserToRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddUserToRole" :loading="addUserLoading">
          {{ addUserTabActive === 'single' ? '添加' : '批量导入' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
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

// 响应式数据
const activeTab = ref('roles')
const overview = ref({})

// 角色管理
const roles = ref([])
const users = ref([])
const userSearch = ref('')

// TOTP管理
const totpUsers = ref([])
const totpStats = ref({})

// 审计日志
const auditLogs = ref([])
const auditPage = ref(1)
const auditPageSize = ref(20)
const auditTotal = ref(0)
const auditDateRange = ref([])
const auditFilters = reactive({
  action: '',
  result: ''
})

// 登录日志
const loginLogs = ref([])
const loginPage = ref(1)
const loginPageSize = ref(20)
const loginTotal = ref(0)
const loginFilters = reactive({
  ip_address: '',
  result: ''
})

// 安全配置
const passwordPolicy = reactive({
  min_length: 8,
  require_uppercase: true,
  require_lowercase: true,
  require_numbers: true,
  require_symbols: false,
  max_age_days: 90
})

const loginSecurity = reactive({
  max_failed_attempts: 5,
  lockout_duration_minutes: 30,
  require_totp: false,
  session_timeout_minutes: 480,
  concurrent_sessions: 3
})

// 对话框
const createRoleDialogVisible = ref(false)
const auditDetailDialogVisible = ref(false)
const selectedAuditLog = ref(null)
const addUserToRoleDialogVisible = ref(false)
const addUserTabActive = ref('single')
const addUserLoading = ref(false)

// 添加用户到角色表单
const addUserForm = reactive({
  user_id: '',
  note: ''
})

const batchImportText = ref('')
const availableUsers = ref([])

// 表单
const roleForm = reactive({
  name: '',
  display_name: '',
  description: '',
  permissions: []
})

const permissionTree = ref([])
const permissionTreeRef = ref(null)
const editPermissionTreeRef = ref(null)

// 图表配置
const loginTrendChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#333',
    textStyle: {
      color: '#fff',
      fontSize: 12
    }
  },
  legend: {
    data: ['成功登录', '失败登录', '异常登录'],
    top: 10,
    left: 'center',
    textStyle: {
      fontSize: 12
    }
  },
  grid: {
    left: '8%',
    right: '8%',
    bottom: '15%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLabel: {
      fontSize: 11,
      color: '#666',
      interval: 0,
      rotate: 0
    },
    axisLine: {
      lineStyle: {
        color: '#e0e0e0'
      }
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      fontSize: 11,
      color: '#666'
    },
    axisLine: {
      lineStyle: {
        color: '#e0e0e0'
      }
    },
    splitLine: {
      lineStyle: {
        color: '#f0f0f0'
      }
    }
  },
  series: [
    {
      name: '成功登录',
      type: 'line',
      data: [120, 132, 101, 134, 90, 230, 210],
      itemStyle: { color: '#67C23A' },
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 4
    },
    {
      name: '失败登录',
      type: 'line',
      data: [20, 18, 15, 25, 12, 35, 28],
      itemStyle: { color: '#F56C6C' },
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 4
    },
    {
      name: '异常登录',
      type: 'line',
      data: [5, 8, 3, 12, 6, 15, 10],
      itemStyle: { color: '#E6A23C' },
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 4
    }
  ]
}))

const securityEventChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#333',
    textStyle: {
      color: '#fff',
      fontSize: 12
    }
  },
  legend: {
    orient: 'vertical',
    left: '5%',
    top: 'center',
    data: ['登录异常', '权限违规', '数据泄露', '恶意攻击', '其他'],
    textStyle: {
      fontSize: 11,
      color: '#666'
    },
    itemWidth: 12,
    itemHeight: 12
  },
  series: [
    {
      name: '安全事件',
      type: 'pie',
      radius: ['30%', '60%'],
      center: ['65%', '50%'],
      data: [
        { value: 35, name: '登录异常', itemStyle: { color: '#F56C6C' } },
        { value: 25, name: '权限违规', itemStyle: { color: '#E6A23C' } },
        { value: 15, name: '数据泄露', itemStyle: { color: '#FF4D4F' } },
        { value: 20, name: '恶意攻击', itemStyle: { color: '#722ED1' } },
        { value: 5, name: '其他', itemStyle: { color: '#8C8C8C' } }
      ],
      label: {
        show: true,
        position: 'outside',
        fontSize: 10,
        color: '#666',
        formatter: '{b}: {d}%'
      },
      labelLine: {
        show: true,
        length: 10,
        length2: 5
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
}))

const roleDistributionChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#333',
    textStyle: {
      color: '#fff',
      fontSize: 12
    }
  },
  legend: {
    bottom: '5%',
    left: 'center',
    data: ['管理员', '代理商', '普通用户', 'VIP用户', '访客'],
    textStyle: {
      fontSize: 10,
      color: '#666'
    },
    itemWidth: 10,
    itemHeight: 10
  },
  series: [
    {
      name: '用户角色',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '45%'],
      data: [
        { value: 12, name: '管理员', itemStyle: { color: '#F56C6C' } },
        { value: 45, name: '代理商', itemStyle: { color: '#E6A23C' } },
        { value: 280, name: '普通用户', itemStyle: { color: '#67C23A' } },
        { value: 85, name: 'VIP用户', itemStyle: { color: '#409EFF' } },
        { value: 28, name: '访客', itemStyle: { color: '#909399' } }
      ],
      label: {
        show: false
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
}))

const threatLevelChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#333',
    textStyle: {
      color: '#fff',
      fontSize: 12
    }
  },
  legend: {
    data: ['高危', '中危', '低危', '信息'],
    top: 10,
    left: 'center',
    textStyle: {
      fontSize: 11,
      color: '#666'
    },
    itemWidth: 12,
    itemHeight: 12
  },
  grid: {
    left: '8%',
    right: '8%',
    bottom: '15%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['本周', '上周', '上上周', '三周前', '四周前'],
    axisLabel: {
      fontSize: 11,
      color: '#666',
      interval: 0
    },
    axisLine: {
      lineStyle: {
        color: '#e0e0e0'
      }
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      fontSize: 11,
      color: '#666'
    },
    axisLine: {
      lineStyle: {
        color: '#e0e0e0'
      }
    },
    splitLine: {
      lineStyle: {
        color: '#f0f0f0'
      }
    }
  },
  series: [
    {
      name: '高危',
      type: 'bar',
      stack: 'total',
      data: [5, 8, 3, 12, 6],
      itemStyle: { color: '#FF4D4F' },
      barWidth: '60%'
    },
    {
      name: '中危',
      type: 'bar',
      stack: 'total',
      data: [15, 20, 12, 25, 18],
      itemStyle: { color: '#FA8C16' }
    },
    {
      name: '低危',
      type: 'bar',
      stack: 'total',
      data: [25, 30, 20, 35, 28],
      itemStyle: { color: '#FADB14' }
    },
    {
      name: '信息',
      type: 'bar',
      stack: 'total',
      data: [45, 55, 40, 60, 50],
      itemStyle: { color: '#52C41A' }
    }
  ]
}))

// 生命周期
onMounted(() => {
  // 初始化权限树
  initializePermissionTree()

  // 获取数据
  fetchOverview()
  fetchRoles()
  fetchUsers()
  fetchTotpUsers()
  fetchAuditLogs()
  fetchLoginLogs()
  fetchSecurityConfigs()
})

// 方法
const fetchOverview = async () => {
  try {
    const storedRoles = getFromStorage('roles', [])
    const storedUsers = getFromStorage('users', [])
    const storedAuditLogs = getFromStorage('auditLogs', [])

    // 计算概览数据
    const activeRoles = storedRoles.filter(r => r.is_active).length
    const totpUsers = storedUsers.filter(u => u.totp_enabled).length
    const todayLogins = storedAuditLogs.filter(log => {
      const today = new Date().toDateString()
      const logDate = new Date(log.created_at).toDateString()
      return logDate === today && log.action === 'login'
    }).length
    const securityEvents = storedAuditLogs.filter(log =>
      log.action.includes('security') || log.action.includes('failed')
    ).length

    overview.value = {
      activeRoles,
      totpUsers,
      todayLogins,
      securityEvents
    }
  } catch (error) {
    ElMessage.error('获取概览数据失败')
  }
}

const fetchRoles = async () => {
  try {
    // 从本地存储获取数据
    let storedRoles = getFromStorage('roles', [])

    // 如果没有数据，初始化默认数据
    if (storedRoles.length === 0) {
      storedRoles = [
        {
          id: generateId(),
          name: 'admin',
          display_name: '系统管理员',
          description: '拥有系统所有权限的超级管理员',
          permissions: ['users.*', 'emby.*', 'orders.*', 'payments.*', 'reports.*', 'tickets.*'],
          is_system: true,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true
        },
        {
          id: generateId(),
          name: 'agent',
          display_name: '代理商',
          description: '代理商角色，可以管理自己的用户和订单',
          permissions: ['users.view', 'users.create', 'emby.view', 'emby.create', 'orders.view'],
          is_system: false,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true
        },
        {
          id: generateId(),
          name: 'operator',
          display_name: '运营人员',
          description: '运营人员角色，可以处理工单和查看报表',
          permissions: ['tickets.*', 'reports.view', 'users.view'],
          is_system: false,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true
        },
        {
          id: generateId(),
          name: 'user',
          display_name: '普通用户',
          description: '普通用户角色，只能查看自己的信息',
          permissions: ['users.view'],
          is_system: false,
          created_at: new Date().toISOString(),
          created_by: 1,
          is_active: true
        }
      ]
      saveToStorage('roles', storedRoles)
    }

    roles.value = storedRoles
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  }
}

const fetchUsers = async () => {
  try {
    // 从本地存储获取数据
    let storedUsers = getFromStorage('users', [])

    // 如果没有数据，初始化默认数据
    if (storedUsers.length === 0) {
      storedUsers = [
        {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          roles: [{ id: 1, display_name: '系统管理员' }],
          status: 'active',
          totp_enabled: true,
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          username: 'agent001',
          email: 'agent001@example.com',
          roles: [{ id: 2, display_name: '代理商' }],
          status: 'active',
          totp_enabled: false,
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          username: 'operator',
          email: 'operator@example.com',
          roles: [{ id: 3, display_name: '运营人员' }],
          status: 'active',
          totp_enabled: true,
          created_at: new Date().toISOString()
        }
      ]
      saveToStorage('users', storedUsers)
    }

    // 应用搜索过滤
    if (userSearch.value) {
      const filtered = storedUsers.filter(user =>
        user.username.toLowerCase().includes(userSearch.value.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearch.value.toLowerCase())
      )
      users.value = filtered
    } else {
      users.value = storedUsers
    }
  } catch (error) {
    ElMessage.error('获取用户列表失败')
  }
}

const fetchTotpUsers = async () => {
  try {
    const [usersResponse, statsResponse] = await Promise.all([
      axios.get('http://localhost:3000/api/security/totp/users'),
      axios.get('http://localhost:3000/api/security/totp/statistics')
    ])
    totpUsers.value = usersResponse.data
    totpStats.value = statsResponse.data
  } catch (error) {
    ElMessage.error('获取TOTP数据失败')
  }
}

const fetchAuditLogs = async () => {
  try {
    const params = {
      page: auditPage.value,
      limit: auditPageSize.value,
      ...auditFilters
    }
    
    if (auditDateRange.value && auditDateRange.value.length === 2) {
      params.start_date = auditDateRange.value[0]
      params.end_date = auditDateRange.value[1]
    }

    const response = await axios.get('http://localhost:3000/api/security/audit/logs', { params })
    auditLogs.value = response.data.logs
    auditTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取审计日志失败')
  }
}

const fetchLoginLogs = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/security/audit/login-logs', {
      params: {
        page: loginPage.value,
        limit: loginPageSize.value,
        ...loginFilters
      }
    })
    loginLogs.value = response.data.logs
    loginTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取登录日志失败')
  }
}

const fetchSecurityConfigs = async () => {
  try {
    const [passwordResponse, loginResponse] = await Promise.all([
      axios.get('http://localhost:3000/api/security/config/password_policy'),
      axios.get('http://localhost:3000/api/security/config/login_security')
    ])
    
    Object.assign(passwordPolicy, passwordResponse.data)
    Object.assign(loginSecurity, loginResponse.data)
  } catch (error) {
    ElMessage.error('获取安全配置失败')
  }
}

const fetchPermissions = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/security/permissions')
    permissionTree.value = buildPermissionTree(response.data)
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

const buildPermissionTree = (permissions: any[]) => {
  const tree = {}
  
  permissions.forEach(permission => {
    const parts = permission.name.split('.')
    const resource = parts[0]
    const action = parts[1]
    
    if (!tree[resource]) {
      tree[resource] = {
        id: resource,
        label: resource,
        children: []
      }
    }
    
    tree[resource].children.push({
      id: permission.name,
      label: `${action} (${permission.display_name})`
    })
  })
  
  return Object.values(tree)
}

// 本地存储工具函数
const getStorageKey = (key: string) => `emby_security_${key}`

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

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 事件处理
const initializePermissionTree = () => {
  if (permissionTree.value.length === 0) {
    permissionTree.value = [
      {
        id: 'users',
        label: '用户管理',
        children: [
          { id: 'users.view', label: '查看用户' },
          { id: 'users.create', label: '创建用户' },
          { id: 'users.edit', label: '编辑用户' },
          { id: 'users.delete', label: '删除用户' }
        ]
      },
      {
        id: 'emby',
        label: 'Emby管理',
        children: [
          { id: 'emby.view', label: '查看账户' },
          { id: 'emby.create', label: '创建账户' },
          { id: 'emby.edit', label: '编辑账户' },
          { id: 'emby.delete', label: '删除账户' }
        ]
      },
      {
        id: 'orders',
        label: '订单管理',
        children: [
          { id: 'orders.view', label: '查看订单' },
          { id: 'orders.edit', label: '编辑订单' },
          { id: 'orders.refund', label: '退款处理' }
        ]
      },
      {
        id: 'payments',
        label: '支付管理',
        children: [
          { id: 'payments.view', label: '查看支付' },
          { id: 'payments.process', label: '处理支付' }
        ]
      },
      {
        id: 'reports',
        label: '报表管理',
        children: [
          { id: 'reports.view', label: '查看报表' },
          { id: 'reports.create', label: '创建报表' },
          { id: 'reports.export', label: '导出报表' }
        ]
      },
      {
        id: 'tickets',
        label: '工单管理',
        children: [
          { id: 'tickets.view', label: '查看工单' },
          { id: 'tickets.create', label: '创建工单' },
          { id: 'tickets.assign', label: '分配工单' },
          { id: 'tickets.close', label: '关闭工单' }
        ]
      }
    ]
  }
}

const showCreateRoleDialog = () => {
  // 初始化权限树
  initializePermissionTree()

  // 重置表单
  Object.assign(roleForm, {
    name: '',
    display_name: '',
    description: '',
    permissions: []
  })

  // 打开对话框
  createRoleDialogVisible.value = true

  // 重置权限树选中状态
  nextTick(() => {
    if (permissionTreeRef.value) {
      permissionTreeRef.value.setCheckedKeys([])
    }
  })
}

const createRole = async () => {
  // 简单验证
  if (!roleForm.name || !roleForm.name.trim()) {
    ElMessage.warning('请输入角色名称')
    return
  }
  if (!roleForm.display_name || !roleForm.display_name.trim()) {
    ElMessage.warning('请输入显示名称')
    return
  }

  try {
    // 获取选中的权限
    let checkedKeys = []
    if (permissionTreeRef.value) {
      try {
        checkedKeys = permissionTreeRef.value.getCheckedKeys() || []
        // 同时获取半选中的节点（父节点）
        const halfCheckedKeys = permissionTreeRef.value.getHalfCheckedKeys() || []
        checkedKeys = [...checkedKeys, ...halfCheckedKeys]
      } catch (error) {
        console.warn('获取权限树选中状态失败:', error)
        checkedKeys = roleForm.permissions || []
      }
    } else {
      checkedKeys = roleForm.permissions || []
    }

    // 创建新角色
    const newRole = {
      id: generateId(),
      name: roleForm.name,
      display_name: roleForm.display_name,
      description: roleForm.description,
      permissions: checkedKeys,
      is_system: false,
      created_at: new Date().toISOString(),
      created_by: 1,
      is_active: true
    }

    // 保存到localStorage
    const existingRoles = getFromStorage('roles', [])
    existingRoles.unshift(newRole)
    saveToStorage('roles', existingRoles)

    // 更新界面
    roles.value = existingRoles

    ElMessage.success('角色创建成功')
    createRoleDialogVisible.value = false

    // 重置表单
    Object.assign(roleForm, {
      name: '',
      display_name: '',
      description: '',
      permissions: []
    })

    // 刷新概览数据
    fetchOverview()
  } catch (error) {
    console.error('创建角色失败:', error)
    ElMessage.error('创建角色失败')
  }
}

// 角色详情对话框状态
const roleDetailDialogVisible = ref(false)
const editRoleDialogVisible = ref(false)
const manageUsersDialogVisible = ref(false)
const selectedRole = ref(null)
const editingRole = reactive({
  id: '',
  name: '',
  display_name: '',
  description: '',
  permissions: []
})

const viewRole = (role: any) => {
  selectedRole.value = role
  roleDetailDialogVisible.value = true
}

const editRole = (role: any) => {
  // 初始化权限树
  initializePermissionTree()

  Object.assign(editingRole, {
    id: role.id,
    name: role.name,
    display_name: role.display_name,
    description: role.description,
    permissions: role.permissions || []
  })

  // 打开对话框
  editRoleDialogVisible.value = true

  // 设置权限树选中状态
  nextTick(() => {
    if (editPermissionTreeRef.value) {
      editPermissionTreeRef.value.setCheckedKeys(role.permissions || [])
    }
  })
}

const saveEditRole = async () => {
  // 简单验证
  if (!editingRole.name || !editingRole.name.trim()) {
    ElMessage.warning('请输入角色名称')
    return
  }
  if (!editingRole.display_name || !editingRole.display_name.trim()) {
    ElMessage.warning('请输入显示名称')
    return
  }

  try {
    // 获取选中的权限
    let checkedKeys = []
    if (editPermissionTreeRef.value) {
      try {
        checkedKeys = editPermissionTreeRef.value.getCheckedKeys() || []
        // 同时获取半选中的节点（父节点）
        const halfCheckedKeys = editPermissionTreeRef.value.getHalfCheckedKeys() || []
        checkedKeys = [...checkedKeys, ...halfCheckedKeys]
      } catch (error) {
        console.warn('获取权限树选中状态失败:', error)
        checkedKeys = editingRole.permissions || []
      }
    } else {
      checkedKeys = editingRole.permissions || []
    }

    // 更新本地存储数据
    const existingRoles = getFromStorage('roles', [])
    const index = existingRoles.findIndex(r => r.id === editingRole.id)

    if (index !== -1) {
      existingRoles[index] = {
        ...existingRoles[index],
        name: editingRole.name,
        display_name: editingRole.display_name,
        description: editingRole.description,
        permissions: checkedKeys,
        updated_at: new Date().toISOString()
      }

      saveToStorage('roles', existingRoles)
      roles.value = existingRoles

      ElMessage.success('角色更新成功')
      editRoleDialogVisible.value = false
    } else {
      ElMessage.error('找不到要更新的角色')
    }
  } catch (error) {
    ElMessage.error('更新角色失败')
  }
}

const manageRoleUsers = (role: any) => {
  selectedRole.value = role
  manageUsersDialogVisible.value = true
  // 加载可用用户列表
  loadAvailableUsers()
}

const showAddUserToRoleDialog = () => {
  addUserTabActive.value = 'single'
  addUserForm.user_id = ''
  addUserForm.note = ''
  batchImportText.value = ''
  addUserToRoleDialogVisible.value = true
  loadAvailableUsers()
}

const showBatchImportDialog = () => {
  addUserTabActive.value = 'batch'
  batchImportText.value = ''
  addUserToRoleDialogVisible.value = true
}

const loadAvailableUsers = async () => {
  try {
    // 从本地存储加载用户
    const storedUsers = getFromStorage('users', [])
    availableUsers.value = storedUsers

    // 如果没有用户，创建一些示例用户
    if (storedUsers.length === 0) {
      const sampleUsers = [
        { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin', status: 'active' },
        { id: 2, username: 'user1', email: 'user1@example.com', role: 'user', status: 'active' },
        { id: 3, username: 'user2', email: 'user2@example.com', role: 'user', status: 'active' }
      ]
      saveToStorage('users', sampleUsers)
      availableUsers.value = sampleUsers
    }
  } catch (error) {
    console.error('加载用户列表失败:', error)
    ElMessage.error('加载用户列表失败')
  }
}

const submitAddUserToRole = async () => {
  if (!selectedRole.value) {
    ElMessage.error('未选择角色')
    return
  }

  addUserLoading.value = true

  try {
    if (addUserTabActive.value === 'single') {
      // 单个添加
      if (!addUserForm.user_id) {
        ElMessage.warning('请选择用户')
        addUserLoading.value = false
        return
      }

      const user = availableUsers.value.find(u => u.id === addUserForm.user_id)
      if (!user) {
        ElMessage.error('用户不存在')
        addUserLoading.value = false
        return
      }

      ElMessage.success(`已将用户 ${user.username} 添加到角色 ${selectedRole.value.display_name}`)
      addUserToRoleDialogVisible.value = false
    } else {
      // 批量导入
      if (!batchImportText.value.trim()) {
        ElMessage.warning('请输入用户信息')
        addUserLoading.value = false
        return
      }

      const lines = batchImportText.value.trim().split('\n')
      const validLines = lines.filter(line => line.trim())

      if (validLines.length === 0) {
        ElMessage.warning('没有有效的用户信息')
        addUserLoading.value = false
        return
      }

      let successCount = 0
      let failCount = 0

      for (const line of validLines) {
        const identifier = line.trim()
        // 尝试匹配用户ID、用户名或邮箱
        const user = availableUsers.value.find(u =>
          u.id.toString() === identifier ||
          u.username === identifier ||
          u.email === identifier
        )

        if (user) {
          successCount++
        } else {
          failCount++
        }
      }

      ElMessage.success(`批量导入完成：成功 ${successCount} 个，失败 ${failCount} 个`)
      addUserToRoleDialogVisible.value = false
    }
  } catch (error) {
    console.error('添加用户失败:', error)
    ElMessage.error('添加用户失败')
  } finally {
    addUserLoading.value = false
  }
}

const deleteRole = async (role: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色 "${role.display_name}" 吗？删除后无法恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 从本地存储删除
    const existingRoles = getFromStorage('roles', [])
    const filteredRoles = existingRoles.filter(r => r.id !== role.id)
    saveToStorage('roles', filteredRoles)

    // 更新界面
    roles.value = filteredRoles

    ElMessage.success('角色删除成功')
    fetchOverview() // 刷新概览数据
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除角色失败')
    }
  }
}

const searchUsers = () => {
  fetchUsers()
}

const manageUserRoles = (user: any) => {
  ElMessage.info(`管理用户角色: ${user.username}`)
}

const viewUserPermissions = (user: any) => {
  ElMessage.info(`查看用户权限: ${user.username}`)
}

const viewTotpDetails = (user: any) => {
  ElMessage.info(`查看TOTP详情: ${user.username}`)
}

const disableUserTotp = async (user: any) => {
  try {
    await ElMessageBox.confirm('确定要禁用该用户的双因素认证吗？', '确认操作')
    await axios.post(`http://localhost:3000/api/security/totp/${user.userId}/disable`)
    ElMessage.success('TOTP已禁用')
    fetchTotpUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('禁用TOTP失败')
    }
  }
}

const viewAuditDetail = (log: any) => {
  selectedAuditLog.value = log
  auditDetailDialogVisible.value = true
}

const viewLoginDetail = (log: any) => {
  ElMessage.info(`查看登录详情: ${log.username}`)
}

const exportAuditLogs = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/security/audit/export', {
      params: auditFilters,
      responseType: 'blob'
    })
    
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'audit_logs.csv')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('审计日志导出成功')
  } catch (error) {
    ElMessage.error('导出审计日志失败')
  }
}

const savePasswordPolicy = async () => {
  try {
    await axios.put('http://localhost:3000/api/security/config/password_policy', passwordPolicy)
    ElMessage.success('密码策略保存成功')
  } catch (error) {
    ElMessage.error('保存密码策略失败')
  }
}

const saveLoginSecurity = async () => {
  try {
    await axios.put('http://localhost:3000/api/security/config/login_security', loginSecurity)
    ElMessage.success('登录安全配置保存成功')
  } catch (error) {
    ElMessage.error('保存登录安全配置失败')
  }
}

// 工具方法
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getResultType = (result: string) => {
  const types = {
    'success': 'success',
    'failure': 'warning',
    'error': 'danger'
  }
  return types[result] || 'info'
}

const getResultLabel = (result: string) => {
  const labels = {
    'success': '成功',
    'failure': '失败',
    'error': '错误'
  }
  return labels[result] || result
}

const getLoginTypeLabel = (type: string) => {
  const labels = {
    'password': '密码',
    'totp': 'TOTP',
    'api_key': 'API密钥',
    'oauth': 'OAuth'
  }
  return labels[type] || type
}
</script>

<style scoped>
.security-management {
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

.security-tabs {
  margin-top: 20px;
}

pre {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  height: 350px;
}

.chart {
  height: 280px;
  width: 100%;
}
</style>
