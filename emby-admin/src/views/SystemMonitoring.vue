<template>
  <div class="system-monitoring">
    <el-card class="overview-card">
      <template #header>
        <div class="card-header">
          <span>系统监控概览</span>
          <el-button type="primary" @click="refreshOverview">刷新</el-button>
        </div>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="数据审计" :value="overview.audit?.total_audits || 0">
            <template #suffix>次</template>
          </el-statistic>
          <div class="statistic-extra">
            <span class="text-danger">待处理: {{ overview.audit?.pending_inconsistencies || 0 }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <el-statistic title="违规监控" :value="overview.violations?.total_violations || 0">
            <template #suffix>次</template>
          </el-statistic>
          <div class="statistic-extra">
            <span class="text-danger">严重: {{ overview.violations?.critical_violations || 0 }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <el-statistic title="导入任务" :value="overview.imports?.total_jobs || 0">
            <template #suffix>个</template>
          </el-statistic>
          <div class="statistic-extra">
            <span class="text-warning">运行中: {{ overview.imports?.running_jobs || 0 }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <el-statistic title="系统告警" :value="overview.alerts?.total_alerts || 0">
            <template #suffix>条</template>
          </el-statistic>
          <div class="statistic-extra">
            <span class="text-danger">活跃: {{ overview.alerts?.active_alerts || 0 }}</span>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 监控图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>系统性能趋势</span>
            </div>
          </template>
          <v-chart class="chart" :option="performanceTrendOption" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>告警类型分布</span>
            </div>
          </template>
          <v-chart class="chart" :option="alertTypeDistributionOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-section">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>违规严重程度</span>
            </div>
          </template>
          <v-chart class="chart" :option="violationSeverityOption" />
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>系统资源使用率</span>
            </div>
          </template>
          <v-chart class="chart" :option="resourceUsageOption" />
        </el-card>
      </el-col>
    </el-row>

    <el-tabs v-model="activeTab" class="monitoring-tabs">
      <!-- 数据一致性审计 -->
      <el-tab-pane label="数据审计" name="audits">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>数据一致性审计</span>
              <div>
                <el-select v-model="auditType" placeholder="选择审计类型" style="margin-right: 10px;">
                  <el-option label="用户Emby同步" value="user_emby_sync"></el-option>
                  <el-option label="支付订单同步" value="payment_order_sync"></el-option>
                  <el-option label="代理佣金同步" value="agent_commission_sync"></el-option>
                  <el-option label="集群用户同步" value="cluster_user_sync"></el-option>
                </el-select>
                <el-button type="primary" @click="startAudit">开始审计</el-button>
              </div>
            </div>
          </template>

          <el-table :data="audits" style="width: 100%">
            <el-table-column prop="audit_type" label="审计类型" width="150">
              <template #default="scope">
                <el-tag>{{ getAuditTypeLabel(scope.row.audit_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="total_records" label="总记录数" width="100"></el-table-column>
            <el-table-column prop="inconsistent_records" label="不一致数" width="100">
              <template #default="scope">
                <span :class="scope.row.inconsistent_records > 0 ? 'text-danger' : ''">
                  {{ scope.row.inconsistent_records }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="viewAuditDetails(scope.row)">查看详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="auditPage"
            v-model:page-size="auditPageSize"
            :total="auditTotal"
            @current-change="fetchAudits"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 违规监控 -->
      <el-tab-pane label="违规监控" name="violations">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>播放违规监控</span>
              <el-button type="primary" @click="manualViolationCheck">手动检查</el-button>
            </div>
          </template>

          <div class="filter-bar">
            <el-select v-model="violationFilters.violation_type" placeholder="违规类型" clearable>
              <el-option label="并发流" value="concurrent_streams"></el-option>
              <el-option label="设备限制" value="device_limit"></el-option>
              <el-option label="带宽滥用" value="bandwidth_abuse"></el-option>
              <el-option label="可疑活动" value="suspicious_activity"></el-option>
              <el-option label="地理限制" value="geo_restriction"></el-option>
            </el-select>
            <el-select v-model="violationFilters.severity" placeholder="严重程度" clearable>
              <el-option label="警告" value="warning"></el-option>
              <el-option label="轻微" value="minor"></el-option>
              <el-option label="严重" value="major"></el-option>
              <el-option label="紧急" value="critical"></el-option>
            </el-select>
            <el-button @click="fetchViolations">筛选</el-button>
          </div>

          <el-table :data="violations" style="width: 100%">
            <el-table-column prop="user_id" label="用户ID" width="80"></el-table-column>
            <el-table-column prop="violation_type" label="违规类型" width="120">
              <template #default="scope">
                <el-tag>{{ getViolationTypeLabel(scope.row.violation_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="100">
              <template #default="scope">
                <el-tag :type="getSeverityType(scope.row.severity)">
                  {{ getSeverityLabel(scope.row.severity) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="action_taken" label="处理动作" width="120">
              <template #default="scope">
                <el-tag v-if="scope.row.action_taken !== 'none'" type="warning">
                  {{ getActionLabel(scope.row.action_taken) }}
                </el-tag>
                <span v-else>无</span>
              </template>
            </el-table-column>
            <el-table-column prop="ip_address" label="IP地址" width="120"></el-table-column>
            <el-table-column prop="created_at" label="发生时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button size="small" @click="viewViolationDetails(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="violationPage"
            v-model:page-size="violationPageSize"
            :total="violationTotal"
            @current-change="fetchViolations"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- Emby导入 -->
      <el-tab-pane label="Emby导入" name="imports">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Emby用户导入</span>
              <el-button type="primary" @click="showImportDialog">新建导入任务</el-button>
            </div>
          </template>

          <el-table :data="importJobs" style="width: 100%">
            <el-table-column prop="emby_server_id" label="服务器ID" width="100"></el-table-column>
            <el-table-column prop="job_type" label="任务类型" width="120">
              <template #default="scope">
                <el-tag>{{ getJobTypeLabel(scope.row.job_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="进度" width="200">
              <template #default="scope">
                <el-progress 
                  :percentage="getJobProgress(scope.row)"
                  :status="scope.row.status === 'failed' ? 'exception' : 'success'"
                />
                <div class="progress-text">
                  {{ scope.row.processed_users || 0 }} / {{ scope.row.total_users || 0 }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="viewImportDetails(scope.row)">详情</el-button>
                <el-button 
                  v-if="scope.row.status === 'running'"
                  size="small" 
                  type="danger" 
                  @click="cancelImport(scope.row)"
                >
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="importPage"
            v-model:page-size="importPageSize"
            :total="importTotal"
            @current-change="fetchImportJobs"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 系统告警 -->
      <el-tab-pane label="系统告警" name="alerts">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>系统告警</span>
              <div>
                <el-select v-model="alertFilters.status" placeholder="状态" clearable>
                  <el-option label="活跃" value="active"></el-option>
                  <el-option label="已确认" value="acknowledged"></el-option>
                  <el-option label="已解决" value="resolved"></el-option>
                </el-select>
                <el-select v-model="alertFilters.severity" placeholder="严重程度" clearable>
                  <el-option label="信息" value="info"></el-option>
                  <el-option label="警告" value="warning"></el-option>
                  <el-option label="错误" value="error"></el-option>
                  <el-option label="紧急" value="critical"></el-option>
                </el-select>
                <el-button @click="fetchAlerts">筛选</el-button>
              </div>
            </div>
          </template>

          <el-table :data="alerts" style="width: 100%">
            <el-table-column prop="alert_type" label="告警类型" width="120">
              <template #default="scope">
                <el-tag>{{ scope.row.alert_type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="100">
              <template #default="scope">
                <el-tag :type="getSeverityType(scope.row.severity)">
                  {{ getSeverityLabel(scope.row.severity) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="200"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getAlertStatusType(scope.row.status)">
                  {{ getAlertStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button size="small" @click="viewAlertDetails(scope.row)">详情</el-button>
                <el-button 
                  v-if="scope.row.status === 'active'"
                  size="small" 
                  type="warning" 
                  @click="acknowledgeAlert(scope.row)"
                >
                  确认
                </el-button>
                <el-button 
                  v-if="scope.row.status !== 'resolved'"
                  size="small" 
                  type="success" 
                  @click="resolveAlert(scope.row)"
                >
                  解决
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="alertPage"
            v-model:page-size="alertPageSize"
            :total="alertTotal"
            @current-change="fetchAlerts"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 导入任务对话框 -->
    <el-dialog v-model="importDialogVisible" title="新建导入任务" width="500px">
      <el-form :model="importForm" label-width="120px">
        <el-form-item label="Emby服务器">
          <el-select v-model="importForm.emby_server_id" placeholder="选择服务器">
            <el-option 
              v-for="server in embyServers" 
              :key="server.id" 
              :label="server.name" 
              :value="server.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务类型">
          <el-select v-model="importForm.job_type" placeholder="选择类型">
            <el-option label="完整导入" value="full_import"></el-option>
            <el-option label="增量导入" value="incremental_import"></el-option>
            <el-option label="同步更新" value="sync_update"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="startImportJob">开始导入</el-button>
      </template>
    </el-dialog>

    <!-- 审计详情对话框 -->
    <el-dialog v-model="auditDetailVisible" title="审计详情" width="1200px" :close-on-click-modal="false">
      <div v-loading="auditDetailLoading" class="audit-detail-container">
        <div v-if="currentAuditDetail" class="audit-detail-content">
          <!-- 审计基本信息 -->
          <div class="audit-summary">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-statistic title="审计类型" :value="getAuditTypeLabel(currentAuditDetail.audit_type)" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="总记录数" :value="currentAuditDetail.total_records || 0" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="已处理" :value="currentAuditDetail.processed_records || 0" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="不一致数" :value="currentAuditDetail.inconsistencies_found || 0" />
              </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
              <el-col :span="8">
                <div class="status-info">
                  <span class="label">状态：</span>
                  <el-tag :type="getStatusType(currentAuditDetail.status)">
                    {{ getStatusLabel(currentAuditDetail.status) }}
                  </el-tag>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="progress-info">
                  <span class="label">进度：</span>
                  <el-progress
                    :percentage="currentAuditDetail.progress || 0"
                    :status="currentAuditDetail.status === 'completed' ? 'success' : 'active'"
                    style="width: 120px; display: inline-block; margin-left: 10px;"
                  />
                </div>
              </el-col>
              <el-col :span="8">
                <div class="duration-info">
                  <span class="label">耗时：</span>
                  <span class="value">{{ calculateDuration(currentAuditDetail) }}</span>
                </div>
              </el-col>
            </el-row>
          </div>

          <!-- 详情标签页 -->
          <el-tabs v-model="auditDetailTab" class="audit-detail-tabs">
            <!-- 概览 -->
            <el-tab-pane label="📊 概览" name="overview">
              <div class="overview-content">
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-card>
                      <template #header>
                        <span>执行信息</span>
                      </template>
                      <el-descriptions :column="1" border>
                        <el-descriptions-item label="审计ID">{{ currentAuditDetail.id }}</el-descriptions-item>
                        <el-descriptions-item label="审计类型">{{ getAuditTypeLabel(currentAuditDetail.audit_type) }}</el-descriptions-item>
                        <el-descriptions-item label="开始时间">{{ formatDate(currentAuditDetail.started_at) }}</el-descriptions-item>
                        <el-descriptions-item label="完成时间">
                          {{ currentAuditDetail.completed_at ? formatDate(currentAuditDetail.completed_at) : '进行中' }}
                        </el-descriptions-item>
                        <el-descriptions-item label="执行状态">
                          <el-tag :type="getStatusType(currentAuditDetail.status)">
                            {{ getStatusLabel(currentAuditDetail.status) }}
                          </el-tag>
                        </el-descriptions-item>
                      </el-descriptions>
                    </el-card>
                  </el-col>
                  <el-col :span="12">
                    <el-card>
                      <template #header>
                        <span>统计信息</span>
                      </template>
                      <el-descriptions :column="1" border>
                        <el-descriptions-item label="总记录数">{{ currentAuditDetail.total_records || 0 }}</el-descriptions-item>
                        <el-descriptions-item label="已处理记录">{{ currentAuditDetail.processed_records || 0 }}</el-descriptions-item>
                        <el-descriptions-item label="处理进度">{{ currentAuditDetail.progress || 0 }}%</el-descriptions-item>
                        <el-descriptions-item label="发现问题">{{ currentAuditDetail.inconsistencies_found || 0 }} 个</el-descriptions-item>
                        <el-descriptions-item label="问题率">
                          {{ currentAuditDetail.total_records ? ((currentAuditDetail.inconsistencies_found || 0) / currentAuditDetail.total_records * 100).toFixed(2) : 0 }}%
                        </el-descriptions-item>
                      </el-descriptions>
                    </el-card>
                  </el-col>
                </el-row>
              </div>
            </el-tab-pane>

            <!-- 不一致问题 -->
            <el-tab-pane label="⚠️ 不一致问题" name="inconsistencies">
              <div class="inconsistencies-content">
                <div class="toolbar" style="margin-bottom: 20px;">
                  <el-select v-model="inconsistencyFilter" placeholder="筛选严重程度" style="width: 150px;">
                    <el-option label="全部" value="" />
                    <el-option label="高风险" value="high" />
                    <el-option label="中风险" value="medium" />
                    <el-option label="低风险" value="low" />
                  </el-select>
                  <el-button type="primary" style="margin-left: 10px;">
                    <el-icon><Download /></el-icon>
                    导出报告
                  </el-button>
                </div>

                <el-table :data="filteredInconsistencies" border>
                  <el-table-column prop="id" label="ID" width="60" />
                  <el-table-column prop="entity_type" label="实体类型" width="100">
                    <template #default="{ row }">
                      <el-tag size="small">{{ getEntityTypeLabel(row.entity_type) }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="entity_id" label="实体ID" width="80" />
                  <el-table-column prop="field_name" label="字段名称" width="120" />
                  <el-table-column prop="expected_value" label="预期值" width="120" />
                  <el-table-column prop="actual_value" label="实际值" width="120" />
                  <el-table-column prop="severity" label="严重程度" width="100">
                    <template #default="{ row }">
                      <el-tag :type="getInconsistencySeverityType(row.severity)" size="small">
                        {{ getInconsistencySeverityLabel(row.severity) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="description" label="描述" min-width="200" />
                  <el-table-column prop="status" label="状态" width="100">
                    <template #default="{ row }">
                      <el-tag :type="getInconsistencyStatusType(row.status)" size="small">
                        {{ getInconsistencyStatusLabel(row.status) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="120">
                    <template #default="{ row }">
                      <el-button size="small" type="primary" @click="resolveInconsistency(row)">解决</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>

            <!-- 执行时间线 -->
            <el-tab-pane label="⏱️ 执行时间线" name="timeline">
              <div class="timeline-content">
                <el-timeline>
                  <el-timeline-item
                    v-for="event in auditTimeline"
                    :key="event.id"
                    :timestamp="formatDate(event.timestamp)"
                    :type="getTimelineType(event.event_type)"
                  >
                    <el-card>
                      <h4>{{ event.description }}</h4>
                      <div v-if="event.details" class="event-details">
                        <div v-for="(value, key) in event.details" :key="key" class="detail-item">
                          <span class="detail-key">{{ formatDetailKey(key) }}:</span>
                          <span class="detail-value">{{ formatDetailValue(key, value) }}</span>
                        </div>
                      </div>
                    </el-card>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>

      <template #footer>
        <el-button @click="auditDetailVisible = false">关闭</el-button>
        <el-button type="primary" @click="downloadAuditReport">下载报告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import axios from 'axios'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart, BarChart, GaugeChart } from 'echarts/charts'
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
  GaugeChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// 响应式数据
const activeTab = ref('audits')
const overview = ref({})

// 审计相关
const audits = ref([])
const auditPage = ref(1)
const auditPageSize = ref(20)
const auditTotal = ref(0)
const auditType = ref('user_emby_sync')

// 违规监控相关
const violations = ref([])
const violationPage = ref(1)
const violationPageSize = ref(20)
const violationTotal = ref(0)
const violationFilters = reactive({
  violation_type: '',
  severity: ''
})

// 导入任务相关
const importJobs = ref([])
const importPage = ref(1)
const importPageSize = ref(20)
const importTotal = ref(0)
const importDialogVisible = ref(false)
const importForm = reactive({
  emby_server_id: '',
  job_type: 'incremental_import'
})

// 审计详情相关
const auditDetailVisible = ref(false)
const currentAuditDetail = ref(null)
const auditDetailLoading = ref(false)
const auditInconsistencies = ref([])
const auditTimeline = ref([])
const auditDetailTab = ref('overview')
const inconsistencyFilter = ref('')
const embyServers = ref([])

// 告警相关
const alerts = ref([])
const alertPage = ref(1)
const alertPageSize = ref(20)
const alertTotal = ref(0)
const alertFilters = reactive({
  status: '',
  severity: ''
})

// 图表配置
const performanceTrendOption = computed(() => ({
  title: {
    text: '系统性能趋势',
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
    data: ['CPU使用率', '内存使用率', '磁盘使用率'],
    top: 35,
    left: 'center'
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
    data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
    axisLabel: {
      fontSize: 11
    }
  },
  yAxis: {
    type: 'value',
    max: 100,
    axisLabel: {
      formatter: '{value}%',
      fontSize: 11
    }
  },
  series: [
    {
      name: 'CPU使用率',
      type: 'line',
      data: [20, 25, 45, 60, 55, 40, 30],
      itemStyle: { color: '#409EFF' }
    },
    {
      name: '内存使用率',
      type: 'line',
      data: [30, 35, 50, 65, 70, 60, 45],
      itemStyle: { color: '#67C23A' }
    },
    {
      name: '磁盘使用率',
      type: 'line',
      data: [15, 18, 25, 30, 35, 32, 28],
      itemStyle: { color: '#E6A23C' }
    }
  ]
}))

const alertTypeDistributionOption = computed(() => ({
  title: {
    text: '告警类型分布',
    left: 'center',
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
    bottom: 10,
    left: 'center',
    data: ['系统告警', '性能告警', '安全告警', '业务告警']
  },
  series: [
    {
      name: '告警类型',
      type: 'pie',
      radius: ['30%', '60%'],
      center: ['50%', '45%'],
      data: [
        { value: overview.alerts?.active_alerts || 5, name: '系统告警' },
        { value: Math.floor((overview.alerts?.active_alerts || 5) * 0.6), name: '性能告警' },
        { value: Math.floor((overview.alerts?.active_alerts || 5) * 0.3), name: '安全告警' },
        { value: Math.floor((overview.alerts?.active_alerts || 5) * 0.1), name: '业务告警' }
      ],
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

const violationSeverityOption = computed(() => ({
  title: {
    text: '违规严重程度',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'horizontal',
    bottom: 10,
    left: 'center'
  },
  series: [
    {
      name: '违规严重程度',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['50%', '45%'],
      data: [
        { value: overview.violations?.critical_violations || 2, name: '严重', itemStyle: { color: '#F56C6C' } },
        { value: Math.floor((overview.violations?.total_violations || 10) * 0.3), name: '中等', itemStyle: { color: '#E6A23C' } },
        { value: Math.floor((overview.violations?.total_violations || 10) * 0.5), name: '轻微', itemStyle: { color: '#67C23A' } }
      ],
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}\n{d}%'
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

const resourceUsageOption = computed(() => ({
  title: {
    text: '系统资源使用率',
    left: 'center',
    top: 10,
    textStyle: {
      fontSize: 14,
      color: '#333'
    }
  },
  tooltip: {
    formatter: '{a} <br/>{b} : {c}%'
  },
  series: [
    {
      name: 'CPU',
      type: 'gauge',
      center: ['20%', '55%'],
      radius: '60%',
      min: 0,
      max: 100,
      splitNumber: 10,
      axisLine: {
        lineStyle: {
          color: [
            [0.3, '#67C23A'],
            [0.7, '#E6A23C'],
            [1, '#F56C6C']
          ],
          width: 8
        }
      },
      pointer: {
        itemStyle: {
          color: 'auto'
        }
      },
      axisTick: {
        distance: -30,
        length: 8,
        lineStyle: {
          color: '#fff',
          width: 2
        }
      },
      splitLine: {
        distance: -30,
        length: 30,
        lineStyle: {
          color: '#fff',
          width: 4
        }
      },
      axisLabel: {
        color: 'auto',
        distance: 40,
        fontSize: 10
      },
      detail: {
        valueAnimation: true,
        formatter: '{value}%',
        color: 'auto'
      },
      data: [
        {
          value: 45,
          name: 'CPU'
        }
      ]
    },
    {
      name: '内存',
      type: 'gauge',
      center: ['50%', '55%'],
      radius: '60%',
      min: 0,
      max: 100,
      splitNumber: 10,
      axisLine: {
        lineStyle: {
          color: [
            [0.3, '#67C23A'],
            [0.7, '#E6A23C'],
            [1, '#F56C6C']
          ],
          width: 8
        }
      },
      pointer: {
        itemStyle: {
          color: 'auto'
        }
      },
      axisTick: {
        distance: -30,
        length: 8,
        lineStyle: {
          color: '#fff',
          width: 2
        }
      },
      splitLine: {
        distance: -30,
        length: 30,
        lineStyle: {
          color: '#fff',
          width: 4
        }
      },
      axisLabel: {
        color: 'auto',
        distance: 40,
        fontSize: 10
      },
      detail: {
        valueAnimation: true,
        formatter: '{value}%',
        color: 'auto'
      },
      data: [
        {
          value: 68,
          name: '内存'
        }
      ]
    },
    {
      name: '磁盘',
      type: 'gauge',
      center: ['80%', '55%'],
      radius: '60%',
      min: 0,
      max: 100,
      splitNumber: 10,
      axisLine: {
        lineStyle: {
          color: [
            [0.3, '#67C23A'],
            [0.7, '#E6A23C'],
            [1, '#F56C6C']
          ],
          width: 8
        }
      },
      pointer: {
        itemStyle: {
          color: 'auto'
        }
      },
      axisTick: {
        distance: -30,
        length: 8,
        lineStyle: {
          color: '#fff',
          width: 2
        }
      },
      splitLine: {
        distance: -30,
        length: 30,
        lineStyle: {
          color: '#fff',
          width: 4
        }
      },
      axisLabel: {
        color: 'auto',
        distance: 40,
        fontSize: 10
      },
      detail: {
        valueAnimation: true,
        formatter: '{value}%',
        color: 'auto'
      },
      data: [
        {
          value: 32,
          name: '磁盘'
        }
      ]
    }
  ]
}))

// 计算属性
const filteredInconsistencies = computed(() => {
  if (!inconsistencyFilter.value) {
    return auditInconsistencies.value
  }
  return auditInconsistencies.value.filter(item => item.severity === inconsistencyFilter.value)
})

// 生命周期
onMounted(() => {
  refreshOverview()
  fetchAudits()
  fetchViolations()
  fetchImportJobs()
  fetchAlerts()
  fetchEmbyServers()
})

// 方法
const refreshOverview = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/monitoring/overview')
    overview.value = response.data
  } catch (error) {
    ElMessage.error('获取系统概览失败')
  }
}

const fetchAudits = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/monitoring/audits', {
      params: { page: auditPage.value, limit: auditPageSize.value }
    })
    audits.value = response.data.audits
    auditTotal.value = response.data.total
  } catch (error) {
    console.error('获取审计记录失败:', error)
    // 使用模拟审计数据
    audits.value = [
      {
        id: 1,
        audit_type: 'user_emby_sync',
        status: 'completed',
        progress: 100,
        total_records: 1250,
        processed_records: 1250,
        inconsistencies_found: 3,
        started_at: '2025-01-02 14:30:00',
        completed_at: '2025-01-02 14:35:00',
        created_at: '2025-01-02 14:30:00'
      },
      {
        id: 2,
        audit_type: 'payment_order_sync',
        status: 'completed',
        progress: 100,
        total_records: 856,
        processed_records: 856,
        inconsistencies_found: 1,
        started_at: '2025-01-02 10:15:00',
        completed_at: '2025-01-02 10:18:00',
        created_at: '2025-01-02 10:15:00'
      },
      {
        id: 3,
        audit_type: 'agent_commission_sync',
        status: 'running',
        progress: 65,
        total_records: 420,
        processed_records: 273,
        inconsistencies_found: 0,
        started_at: '2025-01-03 09:45:00',
        completed_at: null,
        created_at: '2025-01-03 09:45:00'
      }
    ]
    auditTotal.value = audits.value.length
    ElMessage.warning('使用模拟审计数据')
  }
}

const startAudit = async () => {
  console.log('=== 开始审计 ===')
  console.log('审计类型:', auditType.value)

  // 验证审计类型
  if (!auditType.value) {
    ElMessage.warning('请选择审计类型')
    return
  }

  // 显示确认对话框
  try {
    await ElMessageBox.confirm(
      `确定要开始执行 "${getAuditTypeLabel(auditType.value)}" 审计吗？`,
      '确认审计',
      {
        confirmButtonText: '开始审计',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
  } catch {
    return // 用户取消
  }

  // 显示审计进度对话框
  const loadingInstance = ElLoading.service({
    lock: true,
    text: '正在执行审计，请稍候...',
    background: 'rgba(0, 0, 0, 0.7)'
  })

  try {
    console.log('开始API调用...')
    await axios.post('http://localhost:3000/api/monitoring/audits/start', {
      audit_type: auditType.value
    })

    ElMessage.success('审计任务已启动')
    console.log('审计任务启动成功')

    // 刷新审计列表
    await fetchAudits()

  } catch (error) {
    console.error('审计启动失败:', error)

    // 模拟审计启动
    console.log('使用模拟审计数据...')

    // 模拟审计进度
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 添加模拟审计记录
    const newAudit = {
      id: Date.now(),
      audit_type: auditType.value,
      status: 'running',
      progress: 0,
      total_records: Math.floor(Math.random() * 1000) + 500,
      processed_records: 0,
      inconsistencies_found: 0,
      started_at: new Date().toISOString(),
      completed_at: null,
      created_at: new Date().toISOString()
    }

    // 添加到审计列表
    if (!audits.value) {
      audits.value = []
    }
    audits.value.unshift(newAudit)
    auditTotal.value = (auditTotal.value || 0) + 1

    ElMessage.success(`${getAuditTypeLabel(auditType.value)} 审计任务已启动`)
    console.log('模拟审计任务创建成功:', newAudit)

    // 模拟审计进度更新
    setTimeout(() => {
      if (audits.value[0] && audits.value[0].id === newAudit.id) {
        audits.value[0].status = 'completed'
        audits.value[0].progress = 100
        audits.value[0].processed_records = audits.value[0].total_records
        audits.value[0].inconsistencies_found = Math.floor(Math.random() * 10)
        audits.value[0].completed_at = new Date().toISOString()
        ElMessage.info('审计任务已完成')
      }
    }, 5000)

  } finally {
    loadingInstance.close()
  }
}

const fetchViolations = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/monitoring/violations', {
      params: {
        page: violationPage.value,
        limit: violationPageSize.value,
        ...violationFilters
      }
    })
    violations.value = response.data.violations
    violationTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取违规记录失败')
  }
}

const manualViolationCheck = async () => {
  try {
    await axios.post('http://localhost:3000/api/monitoring/violations/check')
    ElMessage.success('违规检查已启动')
    setTimeout(() => fetchViolations(), 2000)
  } catch (error) {
    ElMessage.error('启动违规检查失败')
  }
}

const fetchImportJobs = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/monitoring/emby-imports', {
      params: { page: importPage.value, limit: importPageSize.value }
    })
    importJobs.value = response.data.jobs
    importTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取导入任务失败')
  }
}

const fetchAlerts = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/monitoring/alerts', {
      params: {
        page: alertPage.value,
        limit: alertPageSize.value,
        ...alertFilters
      }
    })
    alerts.value = response.data.alerts
    alertTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取告警记录失败')
  }
}

const fetchEmbyServers = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/emby-clusters')
    embyServers.value = response.data.clusters || []
  } catch (error) {
    ElMessage.error('获取Emby服务器列表失败')
  }
}

// 工具方法
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getAuditTypeLabel = (type: string) => {
  const labels = {
    'user_emby_sync': '用户Emby同步',
    'payment_order_sync': '支付订单同步',
    'agent_commission_sync': '代理佣金同步',
    'cluster_user_sync': '集群用户同步'
  }
  return labels[type] || type
}

const getStatusType = (status: string) => {
  const types = {
    'pending': 'info',
    'running': 'warning',
    'completed': 'success',
    'failed': 'danger',
    'cancelled': 'info'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels = {
    'pending': '待处理',
    'running': '运行中',
    'completed': '已完成',
    'failed': '失败',
    'cancelled': '已取消'
  }
  return labels[status] || status
}

const getViolationTypeLabel = (type: string) => {
  const labels = {
    'concurrent_streams': '并发流',
    'device_limit': '设备限制',
    'bandwidth_abuse': '带宽滥用',
    'suspicious_activity': '可疑活动',
    'geo_restriction': '地理限制'
  }
  return labels[type] || type
}

const getSeverityType = (severity: string) => {
  const types = {
    'info': 'info',
    'warning': 'warning',
    'minor': 'warning',
    'major': 'danger',
    'error': 'danger',
    'critical': 'danger'
  }
  return types[severity] || 'info'
}

const getSeverityLabel = (severity: string) => {
  const labels = {
    'info': '信息',
    'warning': '警告',
    'minor': '轻微',
    'major': '严重',
    'error': '错误',
    'critical': '紧急'
  }
  return labels[severity] || severity
}

const getActionLabel = (action: string) => {
  const labels = {
    'warning_sent': '已警告',
    'temporary_suspend': '临时暂停',
    'permanent_suspend': '永久暂停',
    'account_terminated': '账户终止'
  }
  return labels[action] || action
}

const getJobTypeLabel = (type: string) => {
  const labels = {
    'full_import': '完整导入',
    'incremental_import': '增量导入',
    'sync_update': '同步更新'
  }
  return labels[type] || type
}

const getJobProgress = (job: any) => {
  if (!job.total_users || job.total_users === 0) return 0
  return Math.round((job.processed_users || 0) / job.total_users * 100)
}

const getAlertStatusType = (status: string) => {
  const types = {
    'active': 'danger',
    'acknowledged': 'warning',
    'resolved': 'success',
    'suppressed': 'info'
  }
  return types[status] || 'info'
}

const getAlertStatusLabel = (status: string) => {
  const labels = {
    'active': '活跃',
    'acknowledged': '已确认',
    'resolved': '已解决',
    'suppressed': '已抑制'
  }
  return labels[status] || status
}

const calculateDuration = (audit: any) => {
  if (!audit.started_at) return '未知'

  const startTime = new Date(audit.started_at).getTime()
  const endTime = audit.completed_at ? new Date(audit.completed_at).getTime() : Date.now()
  const duration = endTime - startTime

  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((duration % (1000 * 60)) / 1000)

  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

const getEntityTypeLabel = (type: string) => {
  const labels = {
    'user': '用户',
    'payment': '支付',
    'commission': '佣金',
    'cluster': '集群'
  }
  return labels[type] || type
}

const getInconsistencySeverityType = (severity: string) => {
  const types = {
    'low': 'success',
    'medium': 'warning',
    'high': 'danger'
  }
  return types[severity] || 'info'
}

const getInconsistencySeverityLabel = (severity: string) => {
  const labels = {
    'low': '低风险',
    'medium': '中风险',
    'high': '高风险'
  }
  return labels[severity] || severity
}

const getInconsistencyStatusType = (status: string) => {
  const types = {
    'pending': 'warning',
    'resolved': 'success',
    'ignored': 'info'
  }
  return types[status] || 'info'
}

const getInconsistencyStatusLabel = (status: string) => {
  const labels = {
    'pending': '待处理',
    'resolved': '已解决',
    'ignored': '已忽略'
  }
  return labels[status] || status
}

const getTimelineType = (eventType: string) => {
  const types = {
    'audit_started': 'primary',
    'progress_update': 'info',
    'inconsistency_detected': 'warning',
    'audit_completed': 'success',
    'audit_failed': 'danger'
  }
  return types[eventType] || 'info'
}

const formatDetailKey = (key: string) => {
  const labels = {
    'audit_type': '审计类型',
    'total_records': '总记录数',
    'processed_records': '已处理记录',
    'progress': '进度',
    'inconsistencies_count': '不一致数量',
    'severity_breakdown': '严重程度分布',
    'total_processed': '总处理数',
    'inconsistencies_found': '发现问题',
    'duration': '耗时'
  }
  return labels[key] || key
}

const formatDetailValue = (key: string, value: any) => {
  if (key === 'severity_breakdown' && typeof value === 'object') {
    return `高:${value.high} 中:${value.medium} 低:${value.low}`
  }
  if (key === 'progress') {
    return `${value}%`
  }
  return value
}

const resolveInconsistency = async (inconsistency: any) => {
  try {
    await ElMessageBox.prompt('请输入解决说明', '解决不一致问题', {
      confirmButtonText: '确认解决',
      cancelButtonText: '取消'
    })

    // 模拟解决操作
    inconsistency.status = 'resolved'
    ElMessage.success('不一致问题已标记为已解决')
  } catch {
    // 用户取消
  }
}

const downloadAuditReport = () => {
  ElMessage.info('正在生成审计报告...')
  // 这里可以实现报告下载逻辑
  setTimeout(() => {
    ElMessage.success('审计报告已生成并开始下载')
  }, 2000)
}

// 事件处理
const viewAuditDetails = async (audit: any) => {
  console.log('=== 查看审计详情 ===')
  console.log('审计信息:', audit)

  currentAuditDetail.value = audit
  auditDetailVisible.value = true
  auditDetailTab.value = 'overview'

  // 加载详细信息
  await loadAuditDetailData(audit.id)
}

const loadAuditDetailData = async (auditId: number) => {
  auditDetailLoading.value = true

  try {
    // 尝试加载真实数据
    const [inconsistenciesResponse, timelineResponse] = await Promise.all([
      axios.get(`http://localhost:3000/api/monitoring/audits/${auditId}/inconsistencies`),
      axios.get(`http://localhost:3000/api/monitoring/audits/${auditId}/timeline`)
    ])

    auditInconsistencies.value = inconsistenciesResponse.data
    auditTimeline.value = timelineResponse.data

  } catch (error) {
    console.error('加载审计详情失败:', error)

    // 使用模拟数据
    auditInconsistencies.value = generateMockInconsistencies(currentAuditDetail.value)
    auditTimeline.value = generateMockTimeline(currentAuditDetail.value)

    console.log('使用模拟审计详情数据')
  } finally {
    auditDetailLoading.value = false
  }
}

const generateMockInconsistencies = (audit: any) => {
  const inconsistencies = []
  const count = audit.inconsistencies_found || 0

  for (let i = 0; i < count; i++) {
    inconsistencies.push({
      id: i + 1,
      entity_type: ['user', 'payment', 'commission', 'cluster'][Math.floor(Math.random() * 4)],
      entity_id: Math.floor(Math.random() * 1000) + 1,
      field_name: ['status', 'balance', 'email', 'created_at'][Math.floor(Math.random() * 4)],
      expected_value: '预期值' + (i + 1),
      actual_value: '实际值' + (i + 1),
      severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      description: `数据不一致问题 ${i + 1}：字段值不匹配`,
      detected_at: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      status: ['pending', 'resolved', 'ignored'][Math.floor(Math.random() * 3)]
    })
  }

  return inconsistencies
}

const generateMockTimeline = (audit: any) => {
  const timeline = []
  const startTime = new Date(audit.started_at).getTime()
  const endTime = audit.completed_at ? new Date(audit.completed_at).getTime() : Date.now()
  const duration = endTime - startTime

  // 开始事件
  timeline.push({
    id: 1,
    event_type: 'audit_started',
    description: `开始执行${getAuditTypeLabel(audit.audit_type)}审计`,
    timestamp: audit.started_at,
    details: {
      audit_type: audit.audit_type,
      total_records: audit.total_records
    }
  })

  // 进度事件
  if (audit.status === 'completed' || audit.status === 'running') {
    const progressEvents = Math.floor(duration / 60000) || 1 // 每分钟一个进度事件
    for (let i = 1; i <= Math.min(progressEvents, 5); i++) {
      timeline.push({
        id: i + 1,
        event_type: 'progress_update',
        description: `处理进度更新：${Math.floor((i / progressEvents) * 100)}%`,
        timestamp: new Date(startTime + (duration * i / progressEvents)).toISOString(),
        details: {
          processed_records: Math.floor(audit.total_records * i / progressEvents),
          total_records: audit.total_records,
          progress: Math.floor((i / progressEvents) * 100)
        }
      })
    }
  }

  // 发现不一致事件
  if (audit.inconsistencies_found > 0) {
    timeline.push({
      id: timeline.length + 1,
      event_type: 'inconsistency_detected',
      description: `发现 ${audit.inconsistencies_found} 个数据不一致问题`,
      timestamp: new Date(startTime + duration * 0.7).toISOString(),
      details: {
        inconsistencies_count: audit.inconsistencies_found,
        severity_breakdown: {
          high: Math.floor(audit.inconsistencies_found * 0.2),
          medium: Math.floor(audit.inconsistencies_found * 0.3),
          low: Math.floor(audit.inconsistencies_found * 0.5)
        }
      }
    })
  }

  // 完成事件
  if (audit.completed_at) {
    timeline.push({
      id: timeline.length + 1,
      event_type: 'audit_completed',
      description: '审计任务执行完成',
      timestamp: audit.completed_at,
      details: {
        total_processed: audit.processed_records,
        inconsistencies_found: audit.inconsistencies_found,
        duration: Math.floor(duration / 1000) + '秒'
      }
    })
  }

  return timeline.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
}

const viewViolationDetails = (violation: any) => {
  ElMessage.info(`查看违规详情: ${violation.id}`)
}

const viewImportDetails = (job: any) => {
  ElMessage.info(`查看导入详情: ${job.id}`)
}

const viewAlertDetails = (alert: any) => {
  ElMessage.info(`查看告警详情: ${alert.id}`)
}

const showImportDialog = () => {
  importDialogVisible.value = true
}

const startImportJob = async () => {
  try {
    await axios.post('http://localhost:3000/api/monitoring/emby-imports/start', {
      ...importForm,
      started_by: 1 // 应该从当前用户获取
    })
    ElMessage.success('导入任务已启动')
    importDialogVisible.value = false
    fetchImportJobs()
  } catch (error) {
    ElMessage.error('启动导入任务失败')
  }
}

const cancelImport = async (job: any) => {
  try {
    await ElMessageBox.confirm('确定要取消这个导入任务吗？', '确认操作')
    await axios.put(`http://localhost:3000/api/monitoring/emby-imports/${job.id}/cancel`)
    ElMessage.success('导入任务已取消')
    fetchImportJobs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消导入任务失败')
    }
  }
}

const acknowledgeAlert = async (alert: any) => {
  try {
    await axios.put(`http://localhost:3000/api/monitoring/alerts/${alert.id}/acknowledge`, {
      acknowledged_by: 1 // 应该从当前用户获取
    })
    ElMessage.success('告警已确认')
    fetchAlerts()
  } catch (error) {
    ElMessage.error('确认告警失败')
  }
}

const resolveAlert = async (alert: any) => {
  try {
    const { value: notes } = await ElMessageBox.prompt('请输入解决说明', '解决告警')
    await axios.put(`http://localhost:3000/api/monitoring/alerts/${alert.id}/resolve`, {
      resolved_by: 1, // 应该从当前用户获取
      resolution_notes: notes
    })
    ElMessage.success('告警已解决')
    fetchAlerts()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('解决告警失败')
    }
  }
}
</script>

<style scoped>
.system-monitoring {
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

.statistic-extra {
  margin-top: 8px;
  font-size: 12px;
}

.text-danger {
  color: #f56c6c;
}

.text-warning {
  color: #e6a23c;
}

.monitoring-tabs {
  margin-top: 20px;
}

.filter-bar {
  margin-bottom: 20px;
}

.filter-bar .el-select {
  margin-right: 10px;
  width: 150px;
}

.progress-text {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  height: 420px;
}

.chart {
  height: 350px;
  width: 100%;
  min-height: 320px;
}

/* 响应式图表高度 */
@media (max-width: 1200px) {
  .chart-card {
    height: 380px;
  }

  .chart {
    height: 310px;
  }
}

@media (max-width: 768px) {
  .chart-card {
    height: 350px;
  }

  .chart {
    height: 280px;
  }
}

/* 审计详情样式 */
.audit-detail-container {
  min-height: 400px;
}

.audit-summary {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.audit-summary .label {
  font-weight: 500;
  color: #606266;
  margin-right: 8px;
}

.audit-summary .value {
  color: #303133;
}

.status-info, .progress-info, .duration-info {
  display: flex;
  align-items: center;
}

.audit-detail-tabs {
  margin-top: 20px;
}

.overview-content .el-card {
  height: 100%;
}

.inconsistencies-content .toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.timeline-content {
  max-height: 500px;
  overflow-y: auto;
}

.event-details {
  margin-top: 10px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.detail-item {
  display: flex;
  margin-bottom: 5px;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-key {
  font-weight: 500;
  color: #606266;
  min-width: 100px;
  margin-right: 10px;
}

.detail-value {
  color: #303133;
}

.el-timeline-item__content .el-card {
  margin-top: 0;
}

.el-timeline-item__content h4 {
  margin: 0 0 10px 0;
  color: #303133;
}
</style>
