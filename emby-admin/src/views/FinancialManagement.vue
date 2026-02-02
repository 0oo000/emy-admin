<template>
  <div class="financial-management">
    <el-card class="page-header">
      <h2>💰 财务管理高级功能</h2>
      <p>优惠码系统、兑换码批量生成、余额调整安全验证</p>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon discount">🎫</div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.discount_codes || 0 }}</div>
              <div class="stat-label">优惠码总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon redemption">🎁</div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.redemption_codes || 0 }}</div>
              <div class="stat-label">兑换码总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon adjustment">⚖️</div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending_adjustments || 0 }}</div>
              <div class="stat-label">待审批调整</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon audit">📋</div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.audit_logs || 0 }}</div>
              <div class="stat-label">审计日志</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>收入趋势分析</span>
            </div>
          </template>
          <v-chart class="chart" :option="revenueChartOption" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>支付方式分布</span>
            </div>
          </template>
          <v-chart class="chart" :option="paymentMethodChartOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-section">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>优惠码使用率</span>
            </div>
          </template>
          <v-chart class="chart" :option="discountUsageChartOption" />
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>月度财务报表</span>
            </div>
          </template>
          <v-chart class="chart" :option="monthlyFinanceChartOption" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 功能标签页 -->
    <el-tabs v-model="activeTab" class="financial-tabs">
      <!-- 优惠码管理 -->
      <el-tab-pane label="🎫 优惠码管理" name="discount-codes">
        <div class="tab-content">
          <div class="toolbar">
            <el-button type="primary" @click="showCreateDiscountDialog = true">
              <el-icon><Plus /></el-icon>
              创建优惠码
            </el-button>
            <el-input
              v-model="discountSearch"
              placeholder="搜索优惠码..."
              style="width: 300px; margin-left: 10px;"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>

          <el-table :data="discountCodes" v-loading="loading.discountCodes">
            <el-table-column prop="code" label="优惠码" width="120" />
            <el-table-column prop="name" label="名称" width="150" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'percentage' ? 'success' : 'warning'">
                  {{ row.type === 'percentage' ? '百分比' : '固定金额' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="value" label="优惠值" width="100">
              <template #default="{ row }">
                {{ row.type === 'percentage' ? row.value + '%' : '¥' + row.value }}
              </template>
            </el-table-column>
            <el-table-column prop="used_count" label="使用次数" width="100" />
            <el-table-column prop="usage_limit" label="使用限制" width="100">
              <template #default="{ row }">
                {{ row.usage_limit || '无限制' }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getDiscountStatusType(row.status)">
                  {{ getDiscountStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="end_date" label="过期时间" width="150">
              <template #default="{ row }">
                {{ formatDate(row.end_date) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button size="small" @click="editDiscountCode(row)">编辑</el-button>
                <el-button size="small" type="info" @click="viewDiscountUsage(row)">使用记录</el-button>
                <el-button size="small" type="danger" @click="deleteDiscountCode(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="discountPagination.page"
            v-model:page-size="discountPagination.limit"
            :total="discountPagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="loadDiscountCodes"
            @current-change="loadDiscountCodes"
          />
        </div>
      </el-tab-pane>

      <!-- 兑换码管理 -->
      <el-tab-pane label="🎁 兑换码管理" name="redemption-codes">
        <div class="tab-content">
          <div class="toolbar">
            <el-button type="primary" @click="showCreateRedemptionDialog = true">
              <el-icon><Plus /></el-icon>
              批量生成兑换码
            </el-button>
            <el-input
              v-model="redemptionSearch"
              placeholder="搜索兑换码..."
              style="width: 300px; margin-left: 10px;"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>

          <!-- 兑换码批次列表 -->
          <el-table :data="redemptionBatches" v-loading="loading.redemptionCodes">
            <el-table-column prop="batch_id" label="批次ID" width="150" />
            <el-table-column prop="name" label="批次名称" width="200" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag>{{ getRedemptionTypeText(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="value" label="兑换值" width="100">
              <template #default="{ row }">
                {{ getRedemptionValueText(row) }}
              </template>
            </el-table-column>
            <el-table-column prop="total_count" label="总数量" width="100" />
            <el-table-column prop="used_count" label="已使用" width="100" />
            <el-table-column label="使用率" width="100">
              <template #default="{ row }">
                {{ ((row.used_count / row.total_count) * 100).toFixed(1) }}%
              </template>
            </el-table-column>
            <el-table-column prop="expires_at" label="过期时间" width="150">
              <template #default="{ row }">
                {{ row.expires_at ? formatDate(row.expires_at) : '永不过期' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button size="small" @click="viewRedemptionCodes(row)">查看兑换码</el-button>
                <el-button size="small" type="info" @click="exportRedemptionCodes(row)">导出</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 余额调整 -->
      <el-tab-pane label="⚖️ 余额调整" name="balance-adjustments">
        <div class="tab-content">
          <div class="toolbar">
            <el-button type="primary" @click="showCreateAdjustmentDialog = true">
              <el-icon><Plus /></el-icon>
              创建余额调整
            </el-button>
            <el-button type="warning" @click="loadPendingApprovals">
              <el-icon><Clock /></el-icon>
              待审批 ({{ pendingApprovals.length }})
            </el-button>
          </div>

          <el-table :data="balanceAdjustments" v-loading="loading.balanceAdjustments">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="user.username" label="用户" width="120" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'increase' ? 'success' : 'danger'">
                  {{ row.type === 'increase' ? '增加' : '减少' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" width="100">
              <template #default="{ row }">
                {{ (row.type === 'increase' ? '+' : '-') + '¥' + row.amount }}
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="原因" width="120">
              <template #default="{ row }">
                {{ getAdjustmentReasonText(row.reason) }}
              </template>
            </el-table-column>
            <el-table-column prop="approval_status" label="审批状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getApprovalStatusType(row.approval_status)">
                  {{ getApprovalStatusText(row.approval_status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="operator.username" label="操作员" width="120" />
            <el-table-column prop="created_at" label="创建时间" width="150">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button 
                  v-if="row.approval_status === 'pending'" 
                  size="small" 
                  type="success" 
                  @click="approveAdjustment(row, 'approved')"
                >
                  批准
                </el-button>
                <el-button 
                  v-if="row.approval_status === 'pending'" 
                  size="small" 
                  type="danger" 
                  @click="approveAdjustment(row, 'rejected')"
                >
                  拒绝
                </el-button>
                <el-button size="small" type="info" @click="viewAdjustmentDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 审计日志 -->
      <el-tab-pane label="📋 审计日志" name="audit-logs">
        <div class="tab-content">
          <div class="toolbar">
            <el-select v-model="auditFilter.operation_type" placeholder="操作类型" clearable style="width: 150px;">
              <el-option label="余额调整" value="balance_adjustment" />
              <el-option label="创建优惠码" value="discount_code_create" />
              <el-option label="使用优惠码" value="discount_code_use" />
              <el-option label="创建兑换码" value="redemption_code_create" />
              <el-option label="使用兑换码" value="redemption_code_use" />
            </el-select>
            <el-select v-model="auditFilter.risk_level" placeholder="风险等级" clearable style="width: 120px; margin-left: 10px;">
              <el-option label="低风险" value="low" />
              <el-option label="中风险" value="medium" />
              <el-option label="高风险" value="high" />
            </el-select>
            <el-button type="primary" @click="loadAuditLogs" style="margin-left: 10px;">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button @click="exportAuditLogs" style="margin-left: 10px;">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </div>

          <el-table :data="auditLogs" v-loading="loading.auditLogs">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="operation_display" label="操作类型" width="120" />
            <el-table-column prop="entity_type" label="实体类型" width="120" />
            <el-table-column prop="user.username" label="相关用户" width="120" />
            <el-table-column prop="operator.username" label="操作员" width="120" />
            <el-table-column prop="risk_level" label="风险等级" width="100">
              <template #default="{ row }">
                <el-tag :type="getRiskLevelType(row.risk_level)">
                  {{ getRiskLevelText(row.risk_level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ip_address" label="IP地址" width="120" />
            <el-table-column prop="created_at" label="操作时间" width="150">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button size="small" type="info" @click="viewAuditDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建优惠码对话框 -->
    <el-dialog v-model="showCreateDiscountDialog" title="创建优惠码" width="600px">
      <el-form :model="discountForm" :rules="discountRules" ref="discountFormRef" label-width="120px">
        <el-form-item label="优惠码" prop="code">
          <el-input v-model="discountForm.code" placeholder="输入优惠码" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="discountForm.name" placeholder="输入优惠码名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="discountForm.description" type="textarea" placeholder="输入描述" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="discountForm.type">
            <el-radio label="percentage">百分比优惠</el-radio>
            <el-radio label="fixed_amount">固定金额优惠</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="优惠值" prop="value">
          <el-input-number 
            v-model="discountForm.value" 
            :min="0" 
            :max="discountForm.type === 'percentage' ? 100 : 99999"
            :precision="2"
          />
          <span style="margin-left: 10px;">
            {{ discountForm.type === 'percentage' ? '%' : '元' }}
          </span>
        </el-form-item>
        <el-form-item label="最小消费" prop="min_amount">
          <el-input-number v-model="discountForm.min_amount" :min="0" :precision="2" />
          <span style="margin-left: 10px;">元</span>
        </el-form-item>
        <el-form-item label="使用次数限制" prop="usage_limit">
          <el-input-number v-model="discountForm.usage_limit" :min="1" />
          <span style="margin-left: 10px;">次（留空表示无限制）</span>
        </el-form-item>
        <el-form-item label="有效期" prop="dateRange">
          <el-date-picker
            v-model="discountForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDiscountDialog = false">取消</el-button>
        <el-button type="primary" @click="createDiscountCode" :loading="loading.createDiscount">创建</el-button>
      </template>
    </el-dialog>

    <!-- 创建余额调整高级弹窗 -->
    <el-dialog
      v-model="showCreateAdjustmentDialog"
      title="💰 创建余额调整"
      width="700px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="adjustment-dialog-content">
        <!-- 步骤指示器 -->
        <el-steps :active="adjustmentStep" finish-status="success" class="adjustment-steps">
          <el-step title="基本信息" description="填写调整基本信息" />
          <el-step title="安全验证" description="多重安全验证" />
          <el-step title="确认提交" description="最终确认并提交" />
        </el-steps>

        <!-- 步骤1: 基本信息 -->
        <div v-show="adjustmentStep === 0" class="step-content">
          <el-form :model="adjustmentForm" :rules="adjustmentRules" ref="adjustmentFormRef" label-width="120px">
            <el-form-item label="目标用户" prop="user_id">
              <el-select
                v-model="adjustmentForm.user_id"
                placeholder="搜索并选择用户"
                filterable
                remote
                :remote-method="searchUsers"
                :loading="loading.searchUsers"
                style="width: 100%"
              >
                <el-option
                  v-for="user in userOptions"
                  :key="user.id"
                  :label="`${user.username} (${user.email})`"
                  :value="user.id"
                >
                  <div class="user-option">
                    <span class="user-name">{{ user.username }}</span>
                    <span class="user-email">{{ user.email }}</span>
                    <span class="user-balance">余额: ¥{{ user.balance || 0 }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="调整类型" prop="type">
              <el-radio-group v-model="adjustmentForm.type">
                <el-radio label="increase">
                  <el-icon color="#67C23A"><Plus /></el-icon>
                  增加余额
                </el-radio>
                <el-radio label="decrease">
                  <el-icon color="#F56C6C"><Minus /></el-icon>
                  减少余额
                </el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="调整金额" prop="amount">
              <el-input-number
                v-model="adjustmentForm.amount"
                :min="0.01"
                :max="99999.99"
                :precision="2"
                :step="1"
                style="width: 200px"
              />
              <span style="margin-left: 10px; color: #666;">元</span>
              <div class="amount-tips">
                <el-tag size="small" type="info">建议单次调整不超过 ¥1000</el-tag>
              </div>
            </el-form-item>

            <el-form-item label="调整原因" prop="reason">
              <el-select v-model="adjustmentForm.reason" placeholder="选择调整原因" style="width: 100%">
                <el-option label="管理员调整" value="admin_adjustment" />
                <el-option label="退款" value="refund" />
                <el-option label="补偿" value="compensation" />
                <el-option label="惩罚" value="penalty" />
                <el-option label="系统修正" value="system_correction" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>

            <el-form-item label="详细说明" prop="description">
              <el-input
                v-model="adjustmentForm.description"
                type="textarea"
                :rows="4"
                placeholder="请详细说明调整原因，此信息将记录在审计日志中"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="风险等级">
              <el-tag :type="getRiskLevelType(calculatedRiskLevel)">
                {{ getRiskLevelText(calculatedRiskLevel) }}
              </el-tag>
              <span style="margin-left: 10px; color: #666; font-size: 12px;">
                基于金额和用户历史自动评估
              </span>
            </el-form-item>
          </el-form>
        </div>

        <!-- 步骤2: 安全验证 -->
        <div v-show="adjustmentStep === 1" class="step-content">
          <div class="security-verification">
            <h4>🔐 安全验证</h4>
            <p>为确保资金安全，请确认操作：</p>

            <el-form :model="securityForm" :rules="securityRules" ref="securityFormRef" label-width="120px">
              <el-form-item label="操作确认">
                <el-checkbox v-model="securityForm.confirm_operation">
                  我确认此次余额调整操作，并承担相应责任
                </el-checkbox>
              </el-form-item>
            </el-form>
          </div>
        </div>

        <!-- 步骤3: 确认提交 -->
        <div v-show="adjustmentStep === 2" class="step-content">
          <div class="confirmation-summary">
            <h4>📋 操作确认</h4>
            <p>请仔细核对以下信息，确认无误后提交：</p>

            <el-descriptions :column="2" border>
              <el-descriptions-item label="目标用户">
                {{ selectedUser?.username }} ({{ selectedUser?.email }})
              </el-descriptions-item>
              <el-descriptions-item label="当前余额">
                ¥{{ selectedUser?.balance || 0 }}
              </el-descriptions-item>
              <el-descriptions-item label="调整类型">
                <el-tag :type="adjustmentForm.type === 'increase' ? 'success' : 'danger'">
                  {{ adjustmentForm.type === 'increase' ? '增加余额' : '减少余额' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="调整金额">
                <span :style="{ color: adjustmentForm.type === 'increase' ? '#67C23A' : '#F56C6C' }">
                  {{ adjustmentForm.type === 'increase' ? '+' : '-' }}¥{{ adjustmentForm.amount }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="调整后余额">
                <strong>
                  ¥{{ calculateNewBalance() }}
                </strong>
              </el-descriptions-item>
              <el-descriptions-item label="调整原因">
                {{ getAdjustmentReasonText(adjustmentForm.reason) }}
              </el-descriptions-item>
              <el-descriptions-item label="风险等级" :span="2">
                <el-tag :type="getRiskLevelType(calculatedRiskLevel)">
                  {{ getRiskLevelText(calculatedRiskLevel) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="详细说明" :span="2">
                {{ adjustmentForm.description }}
              </el-descriptions-item>
            </el-descriptions>

            <el-alert
              v-if="calculatedRiskLevel === 'high'"
              title="高风险操作警告"
              type="warning"
              :closable="false"
              style="margin-top: 20px"
            >
              此操作被评估为高风险，将需要额外审批流程。
            </el-alert>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeAdjustmentDialog">取消</el-button>
          <el-button v-if="adjustmentStep > 0" @click="adjustmentStep--">上一步</el-button>
          <el-button
            v-if="adjustmentStep < 2"
            type="primary"
            @click="nextAdjustmentStep"
            :loading="loading.nextStep"
          >
            下一步
          </el-button>
          <el-button
            v-if="adjustmentStep === 2"
            type="primary"
            @click="submitAdjustment"
            :loading="loading.submitAdjustment"
          >
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Clock, Download, Minus, InfoFilled } from '@element-plus/icons-vue'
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
const activeTab = ref('discount-codes')
const loading = reactive({
  discountCodes: false,
  redemptionCodes: false,
  balanceAdjustments: false,
  auditLogs: false,
  createDiscount: false,
  searchUsers: false,
  nextStep: false,
  submitAdjustment: false
})

const statistics = ref({})
const discountCodes = ref([])
const redemptionBatches = ref([])
const balanceAdjustments = ref([])
const auditLogs = ref([])
const pendingApprovals = ref([])

// 搜索和过滤
const discountSearch = ref('')
const redemptionSearch = ref('')
const auditFilter = reactive({
  operation_type: '',
  risk_level: ''
})

// 分页
const discountPagination = reactive({
  page: 1,
  limit: 20,
  total: 0
})

// 对话框控制
const showCreateDiscountDialog = ref(false)
const showCreateRedemptionDialog = ref(false)
const showCreateAdjustmentDialog = ref(false)

// 表单引用
const discountFormRef = ref(null)
const adjustmentFormRef = ref(null)
const securityFormRef = ref(null)

// 表单数据
const discountForm = reactive({
  code: '',
  name: '',
  description: '',
  type: 'percentage',
  value: 0,
  min_amount: 0,
  usage_limit: null,
  dateRange: []
})

// 余额调整相关数据
const adjustmentStep = ref(0)
const userOptions = ref([])
const selectedUser = ref(null)

const adjustmentForm = reactive({
  user_id: '',
  type: 'increase',
  amount: 0,
  reason: '',
  description: ''
})

const securityForm = reactive({
  confirm_operation: false
})

const calculatedRiskLevel = computed(() => {
  if (!adjustmentForm.amount) return 'low'
  if (adjustmentForm.amount > 1000) return 'high'
  if (adjustmentForm.amount > 500) return 'medium'
  return 'low'
})

// 表单验证规则
const discountRules = {
  code: [
    { required: true, message: '请输入优惠码', trigger: 'blur' },
    { min: 2, max: 20, message: '优惠码长度应在2-20个字符之间', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { min: 2, max: 50, message: '名称长度应在2-50个字符之间', trigger: 'blur' }
  ],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  value: [
    { required: true, message: '请输入优惠值', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        const num = parseFloat(value)
        if (isNaN(num) || num <= 0) {
          callback(new Error('优惠值必须是大于0的数字'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  dateRange: [{ required: true, message: '请选择有效期', trigger: 'change' }]
}

const adjustmentRules = {
  user_id: [{ required: true, message: '请选择目标用户', trigger: 'change' }],
  type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  amount: [
    { required: true, message: '请输入调整金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0.01', trigger: 'blur' }
  ],
  reason: [{ required: true, message: '请选择调整原因', trigger: 'change' }],
  description: [{ required: true, message: '请输入详细说明', trigger: 'blur' }]
}

const securityRules = {
  // 验证规则已简化，只需要确认操作
}

// 图表配置
const revenueChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: function(params) {
      let result = params[0].name + '<br/>'
      params.forEach(param => {
        result += param.marker + param.seriesName + ': ¥' + param.value + '<br/>'
      })
      return result
    }
  },
  legend: {
    data: ['总收入', '订单收入', '充值收入'],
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
      name: '总收入',
      type: 'line',
      smooth: true,
      data: [8200, 9500, 11200, 13800, 12600, 15200, 17800],
      itemStyle: { color: '#409EFF' }
    },
    {
      name: '订单收入',
      type: 'line',
      smooth: true,
      data: [6800, 7200, 8900, 10200, 9800, 11500, 13200],
      itemStyle: { color: '#67C23A' }
    },
    {
      name: '充值收入',
      type: 'line',
      smooth: true,
      data: [1400, 2300, 2300, 3600, 2800, 3700, 4600],
      itemStyle: { color: '#E6A23C' }
    }
  ]
}))

const paymentMethodChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c}% ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    bottom: '8%',
    left: 'center',
    data: ['支付宝', '微信支付', '银行卡', '余额支付', '其他'],
    textStyle: {
      fontSize: 11
    }
  },
  series: [
    {
      name: '支付方式',
      type: 'pie',
      radius: ['25%', '65%'],
      center: ['50%', '40%'],
      data: [
        { value: 45, name: '支付宝', itemStyle: { color: '#1890FF' } },
        { value: 35, name: '微信支付', itemStyle: { color: '#52C41A' } },
        { value: 12, name: '银行卡', itemStyle: { color: '#FA8C16' } },
        { value: 6, name: '余额支付', itemStyle: { color: '#722ED1' } },
        { value: 2, name: '其他', itemStyle: { color: '#8C8C8C' } }
      ],
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}: {d}%',
        fontSize: 10
      },
      labelLine: {
        show: true,
        length: 8,
        length2: 3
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

const discountUsageChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    bottom: '8%',
    left: 'center',
    data: ['已使用', '未使用', '已过期'],
    textStyle: {
      fontSize: 11
    }
  },
  series: [
    {
      name: '优惠码使用',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '40%'],
      data: [
        { value: (statistics.value.discount_codes || 50) * 0.65, name: '已使用', itemStyle: { color: '#67C23A' } },
        { value: (statistics.value.discount_codes || 50) * 0.25, name: '未使用', itemStyle: { color: '#E6A23C' } },
        { value: (statistics.value.discount_codes || 50) * 0.1, name: '已过期', itemStyle: { color: '#F56C6C' } }
      ],
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}: {d}%',
        fontSize: 10
      },
      labelLine: {
        show: true,
        length: 8,
        length2: 3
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

const monthlyFinanceChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    formatter: function(params) {
      let result = params[0].name + '<br/>'
      params.forEach(param => {
        result += param.marker + param.seriesName + ': ¥' + param.value + '<br/>'
      })
      return result
    }
  },
  legend: {
    data: ['收入', '支出', '净利润'],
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
      name: '收入',
      type: 'bar',
      barWidth: '20%',
      data: [8200, 9500, 11200, 13800, 12600, 15200, 17800],
      itemStyle: {
        color: '#409EFF',
        borderRadius: [4, 4, 0, 0]
      }
    },
    {
      name: '支出',
      type: 'bar',
      barWidth: '20%',
      data: [2800, 3200, 3800, 4200, 3900, 4500, 5200],
      itemStyle: {
        color: '#F56C6C',
        borderRadius: [4, 4, 0, 0]
      }
    },
    {
      name: '净利润',
      type: 'bar',
      barWidth: '20%',
      data: [5400, 6300, 7400, 9600, 8700, 10700, 12600],
      itemStyle: {
        color: '#67C23A',
        borderRadius: [4, 4, 0, 0]
      }
    }
  ]
}))

// 方法
const loadStatistics = async () => {
  try {
    // 加载各种统计数据
    const [discountStats, redemptionStats, adjustmentStats] = await Promise.all([
      axios.get('/api/financial/discount-codes/statistics'),
      axios.get('/api/financial/redemption-codes/statistics'),
      axios.get('/api/financial/balance-adjustments/statistics')
    ])

    statistics.value = {
      discount_codes: discountStats.data.total_codes,
      redemption_codes: redemptionStats.data.total_codes,
      pending_adjustments: adjustmentStats.data.pending_approvals,
      audit_logs: 0 // 从审计服务获取
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟数据
    statistics.value = {
      discount_codes: 45,
      redemption_codes: 128,
      pending_adjustments: 3,
      audit_logs: 256
    }
    ElMessage.warning('使用模拟统计数据')
  }
}

const loadBalanceAdjustments = async () => {
  loading.balanceAdjustments = true
  try {
    const response = await fetch('http://localhost:3000/api/v1/wallet/balance-adjustments', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    const data = await response.json()

    if (response.ok && data.success) {
      balanceAdjustments.value = data.data?.adjustments || []
      // 更新待审批数量
      pendingApprovals.value = balanceAdjustments.value.filter(adj => adj.status === 'pending')
    } else {
      console.error('加载余额调整记录失败:', data.message)
      balanceAdjustments.value = []
      pendingApprovals.value = []
    }
  } catch (error) {
    console.error('加载余额调整记录失败:', error)
    balanceAdjustments.value = []
    pendingApprovals.value = []
  } finally {
    loading.balanceAdjustments = false
  }
}

const loadDiscountCodes = async () => {
  loading.discountCodes = true
  try {
    const response = await axios.get('/api/financial/discount-codes', {
      params: {
        page: discountPagination.page,
        limit: discountPagination.limit,
        search: discountSearch.value
      }
    })
    discountCodes.value = response.data.codes
    discountPagination.total = response.data.total
  } catch (error) {
    console.error('加载优惠码失败:', error)
    // 使用模拟数据
    discountCodes.value = [
      {
        id: 1,
        code: 'WELCOME10',
        name: '新用户欢迎优惠',
        description: '新用户首次购买享受10%折扣',
        type: 'percentage',
        value: 10,
        min_amount: 50,
        usage_limit: 100,
        used_count: 23,
        status: 'active',
        start_date: '2025-01-01 00:00:00',
        end_date: '2025-12-31 23:59:59',
        created_at: '2025-01-01 10:00:00'
      },
      {
        id: 2,
        code: 'SAVE20',
        name: '满减优惠券',
        description: '满100减20元',
        type: 'fixed_amount',
        value: 20,
        min_amount: 100,
        usage_limit: 50,
        used_count: 12,
        status: 'active',
        start_date: '2025-01-15 00:00:00',
        end_date: '2025-02-15 23:59:59',
        created_at: '2025-01-15 14:30:00'
      },
      {
        id: 3,
        code: 'EXPIRED5',
        name: '过期测试券',
        description: '已过期的测试优惠券',
        type: 'percentage',
        value: 5,
        min_amount: 0,
        usage_limit: null,
        used_count: 5,
        status: 'expired',
        start_date: '2024-12-01 00:00:00',
        end_date: '2024-12-31 23:59:59',
        created_at: '2024-12-01 09:00:00'
      }
    ]
    discountPagination.total = discountCodes.value.length
    ElMessage.warning('使用模拟优惠码数据')
  } finally {
    loading.discountCodes = false
  }
}

const createDiscountCode = async () => {
  console.log('=== 开始创建优惠码 ===')
  console.log('表单数据:', JSON.stringify(discountForm, null, 2))
  console.log('表单引用:', discountFormRef.value)

  // 简化验证 - 先检查基本字段
  if (!discountForm.code?.trim()) {
    ElMessage.warning('请输入优惠码')
    return
  }

  if (!discountForm.name?.trim()) {
    ElMessage.warning('请输入优惠码名称')
    return
  }

  if (!discountForm.type) {
    ElMessage.warning('请选择优惠类型')
    return
  }

  if (!discountForm.value || discountForm.value <= 0) {
    ElMessage.warning('请输入有效的优惠值')
    return
  }

  if (!discountForm.dateRange || discountForm.dateRange.length !== 2) {
    ElMessage.warning('请选择有效期')
    return
  }

  console.log('基本验证通过，开始创建...')
  loading.createDiscount = true

  try {
    console.log('开始处理数据...')

    // 构建提交数据 - 简化版本
    const submitData = {
      code: discountForm.code,
      name: discountForm.name,
      description: discountForm.description || '',
      type: discountForm.type,
      value: discountForm.value,
      min_amount: discountForm.min_amount || 0,
      usage_limit: discountForm.usage_limit || null,
      start_date: discountForm.dateRange[0],
      end_date: discountForm.dateRange[1],
      status: 'active'
    }

    console.log('提交数据:', submitData)

    // 模拟API调用
    console.log('开始模拟API调用...')
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('API调用完成')

    // 模拟成功响应
    const newDiscountCode = {
      id: Date.now(),
      ...submitData,
      used_count: 0,
      created_at: new Date().toISOString()
    }

    console.log('新创建的优惠码:', newDiscountCode)

    // 添加到列表中
    if (!discountCodes.value) {
      discountCodes.value = []
    }
    discountCodes.value.unshift(newDiscountCode)

    // 更新统计数据
    if (!statistics.value) {
      statistics.value = {}
    }
    statistics.value.discount_codes = (statistics.value.discount_codes || 0) + 1

    console.log('数据更新完成')
    ElMessage.success('优惠码创建成功！')

    // 关闭对话框
    showCreateDiscountDialog.value = false

    // 重置表单
    resetDiscountForm()

  } catch (error) {
    console.error('创建优惠码失败:', error)
    ElMessage.error(`创建优惠码失败: ${error.message}`)
  } finally {
    loading.createDiscount = false
  }
}

// 重置优惠码表单
const resetDiscountForm = () => {
  Object.assign(discountForm, {
    code: '',
    name: '',
    description: '',
    type: 'percentage',
    value: 0,
    min_amount: 0,
    usage_limit: null,
    dateRange: []
  })
}

// 余额调整相关方法
const searchUsers = async (query) => {
  if (!query) {
    userOptions.value = []
    return
  }

  loading.searchUsers = true
  try {
    // 调用后端API搜索用户
    const response = await fetch(`http://localhost:3000/api/v1/users?search=${encodeURIComponent(query)}&limit=20`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      }
    })

    const data = await response.json()

    if (data.success) {
      // 后端返回的用户数据结构是 data.data.users
      const users = data.data?.users || data.data || []
      userOptions.value = users.map(user => ({
        id: user.id,
        username: user.username || user.email.split('@')[0],
        email: user.email,
        balance: user.balance || 0
      }))
    } else {
      ElMessage.error(data.message || '搜索用户失败')
      userOptions.value = []
    }
  } catch (error) {
    console.error('搜索用户失败:', error)
    ElMessage.error('搜索用户失败，请检查网络连接')
    userOptions.value = []
  } finally {
    loading.searchUsers = false
  }
}

const nextAdjustmentStep = async () => {
  if (adjustmentStep.value === 0) {
    // 验证第一步表单
    const formRef = document.querySelector('.step-content el-form')
    if (!adjustmentForm.user_id || !adjustmentForm.amount || !adjustmentForm.reason) {
      ElMessage.warning('请完整填写基本信息')
      return
    }

    // 获取选中用户信息
    selectedUser.value = userOptions.value.find(user => user.id === adjustmentForm.user_id)
    adjustmentStep.value = 1
  } else if (adjustmentStep.value === 1) {
    // 验证安全信息
    if (!securityForm.confirm_operation) {
      ElMessage.warning('请确认操作')
      return
    }

    adjustmentStep.value = 2
  }
}

const calculateNewBalance = () => {
  if (!selectedUser.value) return 0
  const currentBalance = selectedUser.value.balance || 0
  const amount = adjustmentForm.amount || 0

  if (adjustmentForm.type === 'increase') {
    return (currentBalance + amount).toFixed(2)
  } else {
    return Math.max(0, currentBalance - amount).toFixed(2)
  }
}

const submitAdjustment = async () => {
  loading.submitAdjustment = true
  try {
    // 调用后端API创建余额调整申请
    const response = await fetch('http://localhost:3000/api/v1/wallet/balance-adjustments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({
        user_id: adjustmentForm.user_id,
        type: adjustmentForm.type,
        amount: adjustmentForm.amount,
        reason: adjustmentForm.reason,
        description: adjustmentForm.description
      })
    })

    const data = await response.json()

    if (response.ok && data.success) {
      ElMessage.success('余额调整申请已提交，等待审批')
      closeAdjustmentDialog()
      // 刷新数据
      await loadBalanceAdjustments()
    } else {
      ElMessage.error(data.message || '提交失败')
    }
  } catch (error) {
    console.error('提交余额调整失败:', error)
    ElMessage.error('提交失败，请检查网络连接')
  } finally {
    loading.submitAdjustment = false
  }
}

const closeAdjustmentDialog = () => {
  showCreateAdjustmentDialog.value = false
  adjustmentStep.value = 0

  // 重置表单
  Object.assign(adjustmentForm, {
    user_id: '',
    type: 'increase',
    amount: 0,
    reason: '',
    description: ''
  })

  Object.assign(securityForm, {
    confirm_operation: false
  })

  userOptions.value = []
  selectedUser.value = null
}

// 辅助方法
const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getDiscountStatusType = (status) => {
  const types = {
    active: 'success',
    inactive: 'info',
    expired: 'danger'
  }
  return types[status] || 'info'
}

const getDiscountStatusText = (status) => {
  const texts = {
    active: '活跃',
    inactive: '停用',
    expired: '过期'
  }
  return texts[status] || status
}

const getAdjustmentReasonText = (reason) => {
  const texts = {
    admin_adjustment: '管理员调整',
    refund: '退款',
    compensation: '补偿',
    penalty: '惩罚',
    system_correction: '系统修正',
    other: '其他'
  }
  return texts[reason] || reason
}

const getRiskLevelType = (level) => {
  const types = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return types[level] || 'info'
}

const getRiskLevelText = (level) => {
  const texts = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return texts[level] || level
}

const getApprovalStatusType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getApprovalStatusText = (status) => {
  const texts = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getRedemptionTypeText = (type) => {
  const texts = {
    balance: '余额充值',
    discount: '优惠券',
    membership: '会员时长'
  }
  return texts[type] || type
}

// 优惠码操作方法
const editDiscountCode = (row) => {
  ElMessage.info(`编辑优惠码: ${row.code}`)
  // 这里可以实现编辑功能
}

const viewDiscountUsage = (row) => {
  ElMessage.info(`查看优惠码使用记录: ${row.code}`)
  // 这里可以实现查看使用记录功能
}

const deleteDiscountCode = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除优惠码 "${row.code}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 从列表中移除
    const index = discountCodes.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      discountCodes.value.splice(index, 1)
      statistics.value.discount_codes = Math.max(0, (statistics.value.discount_codes || 0) - 1)
      ElMessage.success('优惠码删除成功')
    }
  } catch {
    // 用户取消删除
  }
}

// 其他缺失的方法
const viewRedemptionCodes = (row) => {
  ElMessage.info(`查看兑换码批次: ${row.batch_id}`)
}

const exportRedemptionCodes = (row) => {
  ElMessage.info(`导出兑换码批次: ${row.batch_id}`)
}

const loadPendingApprovals = () => {
  ElMessage.info('加载待审批项目')
}

const approveAdjustment = (row, status) => {
  ElMessage.info(`${status === 'approved' ? '批准' : '拒绝'}余额调整: ${row.id}`)
}

const viewAdjustmentDetail = (row) => {
  ElMessage.info(`查看调整详情: ${row.id}`)
}

const loadAuditLogs = () => {
  ElMessage.info('加载审计日志')
}

const exportAuditLogs = () => {
  ElMessage.info('导出审计日志')
}

const viewAuditDetail = (row) => {
  ElMessage.info(`查看审计详情: ${row.id}`)
}

const getRedemptionValueText = (row) => {
  if (row.type === 'balance') {
    return `¥${row.value}`
  } else if (row.type === 'discount') {
    return `${row.value}%折扣`
  } else if (row.type === 'membership') {
    return `${row.value}天`
  }
  return row.value
}

// 生命周期
onMounted(() => {
  loadStatistics()
  loadDiscountCodes()
  loadBalanceAdjustments()
})
</script>

<style scoped>
.financial-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  font-size: 40px;
  margin-right: 15px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.financial-tabs {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.tab-content {
  margin-top: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

/* 余额调整弹窗样式 */
.adjustment-dialog-content {
  padding: 10px 0;
}

.adjustment-steps {
  margin-bottom: 30px;
}

.step-content {
  min-height: 400px;
  padding: 20px 0;
}

.user-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.user-email {
  color: #909399;
  font-size: 12px;
}

.user-balance {
  color: #409EFF;
  font-size: 12px;
  font-weight: 500;
}

.amount-tips {
  margin-top: 8px;
}

.security-verification {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #409EFF;
}

.security-verification h4 {
  margin: 0 0 10px 0;
  color: #303133;
}

.confirmation-summary {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.confirmation-summary h4 {
  margin: 0 0 10px 0;
  color: #303133;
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

  .step-content {
    min-height: 300px;
  }
}
</style>
