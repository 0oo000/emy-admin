<template>
  <div class="automation-management">
    <el-card class="overview-card">
      <template #header>
        <div class="card-header">
          <span>自动化与通知系统</span>
          <div>
            <el-button type="primary" @click="showCreateJobDialog">创建定时任务</el-button>
            <el-button type="success" @click="showCreateTemplateDialog">创建通知模板</el-button>
          </div>
        </div>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="定时任务" :value="overview.scheduledJobs || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="通知模板" :value="overview.templates || 0">
            <template #suffix>个</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="今日通知" :value="overview.todayNotifications || 0">
            <template #suffix>条</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="队列待处理" :value="overview.pendingQueue || 0">
            <template #suffix>条</template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-tabs v-model="activeTab" class="automation-tabs">
      <!-- 定时任务 -->
      <el-tab-pane label="定时任务" name="jobs">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>定时任务管理</span>
              <div>
                <el-select v-model="jobFilters.job_type" placeholder="任务类型" clearable style="width: 120px; margin-right: 10px;">
                  <el-option label="Cron" value="cron"></el-option>
                  <el-option label="间隔" value="interval"></el-option>
                  <el-option label="一次性" value="once"></el-option>
                </el-select>
                <el-select v-model="jobFilters.is_active" placeholder="状态" clearable style="width: 100px; margin-right: 10px;">
                  <el-option label="启用" :value="true"></el-option>
                  <el-option label="禁用" :value="false"></el-option>
                </el-select>
                <el-button @click="fetchJobs">筛选</el-button>
              </div>
            </div>
          </template>

          <el-table :data="jobs" style="width: 100%">
            <el-table-column prop="name" label="任务名称" min-width="200"></el-table-column>
            <el-table-column prop="job_type" label="类型" width="100">
              <template #default="scope">
                <el-tag>{{ getJobTypeLabel(scope.row.job_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="schedule_expression" label="调度表达式" width="150"></el-table-column>
            <el-table-column prop="is_active" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
                  {{ scope.row.is_active ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="last_run_at" label="最后执行" width="180">
              <template #default="scope">
                {{ scope.row.last_run_at ? formatDate(scope.row.last_run_at) : '从未执行' }}
              </template>
            </el-table-column>
            <el-table-column prop="next_run_at" label="下次执行" width="180">
              <template #default="scope">
                {{ scope.row.next_run_at ? formatDate(scope.row.next_run_at) : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="success_count" label="成功次数" width="100"></el-table-column>
            <el-table-column prop="failure_count" label="失败次数" width="100"></el-table-column>
            <el-table-column label="操作" width="250">
              <template #default="scope">
                <el-button size="small" @click="viewJob(scope.row)">查看</el-button>
                <el-button size="small" @click="editJob(scope.row)">编辑</el-button>
                <el-button size="small" type="primary" @click="runJobNow(scope.row)">立即执行</el-button>
                <el-button 
                  size="small" 
                  :type="scope.row.is_active ? 'warning' : 'success'"
                  @click="toggleJobStatus(scope.row)"
                >
                  {{ scope.row.is_active ? '禁用' : '启用' }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 通知模板 -->
      <el-tab-pane label="通知模板" name="templates">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>通知模板管理</span>
              <div>
                <el-select v-model="templateFilters.template_type" placeholder="模板类型" clearable style="width: 120px; margin-right: 10px;">
                  <el-option label="邮件" value="email"></el-option>
                  <el-option label="短信" value="sms"></el-option>
                  <el-option label="Webhook" value="webhook"></el-option>
                  <el-option label="Telegram" value="telegram"></el-option>
                  <el-option label="系统通知" value="system"></el-option>
                </el-select>
                <el-button @click="fetchTemplates">筛选</el-button>
              </div>
            </div>
          </template>

          <el-table :data="templates" style="width: 100%">
            <el-table-column prop="name" label="模板名称" min-width="200"></el-table-column>
            <el-table-column prop="template_type" label="类型" width="120">
              <template #default="scope">
                <el-tag>{{ getTemplateTypeLabel(scope.row.template_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="subject_template" label="主题" min-width="200">
              <template #default="scope">
                {{ scope.row.subject_template || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="is_html" label="HTML" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_html ? 'success' : 'info'">
                  {{ scope.row.is_html ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="is_active" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
                  {{ scope.row.is_active ? '启用' : '禁用' }}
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
                <el-button size="small" @click="viewTemplate(scope.row)">查看</el-button>
                <el-button size="small" @click="editTemplate(scope.row)">编辑</el-button>
                <el-button size="small" type="primary" @click="testTemplate(scope.row)">测试</el-button>
                <el-button size="small" type="danger" @click="deleteTemplate(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 通知队列 -->
      <el-tab-pane label="通知队列" name="queue">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>通知队列</span>
              <div>
                <el-select v-model="queueFilters.status" placeholder="状态" clearable style="width: 120px; margin-right: 10px;">
                  <el-option label="待处理" value="pending"></el-option>
                  <el-option label="处理中" value="processing"></el-option>
                  <el-option label="已发送" value="sent"></el-option>
                  <el-option label="失败" value="failed"></el-option>
                  <el-option label="已取消" value="cancelled"></el-option>
                </el-select>
                <el-select v-model="queueFilters.delivery_method" placeholder="发送方式" clearable style="width: 120px; margin-right: 10px;">
                  <el-option label="邮件" value="email"></el-option>
                  <el-option label="短信" value="sms"></el-option>
                  <el-option label="Webhook" value="webhook"></el-option>
                  <el-option label="Telegram" value="telegram"></el-option>
                </el-select>
                <el-button @click="fetchQueue">筛选</el-button>
                <el-button @click="clearQueue" type="warning">清空队列</el-button>
              </div>
            </div>
          </template>

          <el-table :data="queue" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="recipient_address" label="收件人" min-width="200"></el-table-column>
            <el-table-column prop="delivery_method" label="发送方式" width="100">
              <template #default="scope">
                <el-tag>{{ getDeliveryMethodLabel(scope.row.delivery_method) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="subject" label="主题" min-width="200">
              <template #default="scope">
                {{ scope.row.subject || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="priority" label="优先级" width="100">
              <template #default="scope">
                <el-tag :type="getPriorityType(scope.row.priority)">
                  {{ getPriorityLabel(scope.row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="retry_count" label="重试次数" width="100"></el-table-column>
            <el-table-column prop="scheduled_at" label="计划时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.scheduled_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button size="small" @click="viewQueueItem(scope.row)">详情</el-button>
                <el-button 
                  v-if="scope.row.status === 'failed'"
                  size="small" 
                  type="primary" 
                  @click="retryQueueItem(scope.row)"
                >
                  重试
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'pending'"
                  size="small" 
                  type="warning" 
                  @click="cancelQueueItem(scope.row)"
                >
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="queuePage"
            v-model:page-size="queuePageSize"
            :total="queueTotal"
            @current-change="fetchQueue"
            layout="total, prev, pager, next"
            style="margin-top: 20px; text-align: center;"
          />
        </el-card>
      </el-tab-pane>

      <!-- 邮件配置 -->
      <el-tab-pane label="邮件配置" name="email-config">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>SMTP邮件配置</span>
              <el-button type="primary" @click="showCreateEmailConfigDialog">添加配置</el-button>
            </div>
          </template>

          <el-table :data="emailConfigs" style="width: 100%">
            <el-table-column prop="name" label="配置名称" width="150"></el-table-column>
            <el-table-column prop="smtp_host" label="SMTP服务器" width="200"></el-table-column>
            <el-table-column prop="smtp_port" label="端口" width="80"></el-table-column>
            <el-table-column prop="smtp_secure" label="SSL" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.smtp_secure ? 'success' : 'info'">
                  {{ scope.row.smtp_secure ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="from_email" label="发件人邮箱" min-width="200"></el-table-column>
            <el-table-column prop="is_default" label="默认" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_default ? 'success' : 'info'">
                  {{ scope.row.is_default ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="is_active" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
                  {{ scope.row.is_active ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250">
              <template #default="scope">
                <el-button size="small" @click="testEmailConfig(scope.row)">测试</el-button>
                <el-button size="small" @click="editEmailConfig(scope.row)">编辑</el-button>
                <el-button 
                  v-if="!scope.row.is_default"
                  size="small" 
                  type="primary" 
                  @click="setDefaultEmailConfig(scope.row)"
                >
                  设为默认
                </el-button>
                <el-button size="small" type="danger" @click="deleteEmailConfig(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 通知统计 -->
      <el-tab-pane label="通知统计" name="stats">
        <el-card>
          <template #header>
            <span>通知发送统计</span>
          </template>
          
          <el-row :gutter="20" style="margin-bottom: 20px;">
            <el-col :span="6">
              <el-statistic title="今日发送" :value="stats.todaySent || 0">
                <template #suffix>条</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="今日失败" :value="stats.todayFailed || 0">
                <template #suffix>条</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="成功率" :value="stats.successRate || 0">
                <template #suffix>%</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="平均耗时" :value="stats.avgDeliveryTime || 0">
                <template #suffix>ms</template>
              </el-statistic>
            </el-col>
          </el-row>

          <div class="chart-container">
            <h4>发送趋势图</h4>
            <div id="notificationChart" style="height: 400px;"></div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建定时任务对话框 -->
    <el-dialog v-model="createJobDialogVisible" title="创建定时任务" width="600px">
      <el-form :model="jobForm" label-width="120px">
        <el-form-item label="任务名称" required>
          <el-input v-model="jobForm.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="jobForm.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select v-model="jobForm.job_type" placeholder="选择类型">
            <el-option label="Cron表达式" value="cron"></el-option>
            <el-option label="固定间隔" value="interval"></el-option>
            <el-option label="一次性" value="once"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="调度表达式" required>
          <el-input v-model="jobForm.schedule_expression" placeholder="如: 0 */5 * * * *" />
          <div class="form-tip">
            Cron表达式格式: 秒 分 时 日 月 周<br>
            间隔格式: 数字+单位(s/m/h/d)，如: 5m<br>
            一次性: 具体时间戳或相对时间
          </div>
        </el-form-item>
        <el-form-item label="处理器类" required>
          <el-input v-model="jobForm.handler_class" placeholder="如: UserCleanupJob" />
        </el-form-item>
        <el-form-item label="处理器方法" required>
          <el-input v-model="jobForm.handler_method" placeholder="如: execute" />
        </el-form-item>
        <el-form-item label="参数">
          <el-input v-model="jobForm.parameters" type="textarea" rows="3" placeholder="JSON格式参数" />
        </el-form-item>
        <el-form-item label="超时时间(秒)">
          <el-input-number v-model="jobForm.timeout_seconds" :min="30" :max="3600" />
        </el-form-item>
        <el-form-item label="最大重试次数">
          <el-input-number v-model="jobForm.max_retries" :min="0" :max="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createJobDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createJob">创建</el-button>
      </template>
    </el-dialog>

    <!-- 创建通知模板对话框 -->
    <el-dialog v-model="createTemplateDialogVisible" title="创建通知模板" width="800px">
      <el-form :model="templateForm" label-width="120px">
        <el-form-item label="模板名称" required>
          <el-input v-model="templateForm.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="templateForm.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="模板类型" required>
          <el-select v-model="templateForm.template_type" placeholder="选择类型">
            <el-option label="邮件" value="email"></el-option>
            <el-option label="短信" value="sms"></el-option>
            <el-option label="Webhook" value="webhook"></el-option>
            <el-option label="Telegram" value="telegram"></el-option>
            <el-option label="系统通知" value="system"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="主题" required>
          <el-input v-model="templateForm.subject" placeholder="通知主题" />
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input v-model="templateForm.content" type="textarea" rows="6" placeholder="通知内容，支持变量：{{variable_name}}" />
        </el-form-item>
        <el-form-item label="变量定义">
          <el-input v-model="templateForm.variables" type="textarea" rows="3" placeholder='[{"name": "user_name", "description": "用户名"}, {"name": "order_id", "description": "订单ID"}]' />
        </el-form-item>
        <el-form-item label="HTML格式" v-if="templateForm.template_type === 'email'">
          <el-switch v-model="templateForm.is_html" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createTemplateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createTemplate">创建</el-button>
      </template>
    </el-dialog>

    <!-- 查看任务对话框 -->
    <el-dialog v-model="viewJobDialogVisible" title="任务详情" width="600px">
      <el-descriptions :column="2" border v-if="selectedJob">
        <el-descriptions-item label="任务名称">{{ selectedJob.name }}</el-descriptions-item>
        <el-descriptions-item label="任务类型">{{ selectedJob.job_type }}</el-descriptions-item>
        <el-descriptions-item label="调度表达式">{{ selectedJob.schedule_expression }}</el-descriptions-item>
        <el-descriptions-item label="处理器类">{{ selectedJob.handler_class }}</el-descriptions-item>
        <el-descriptions-item label="处理器方法">{{ selectedJob.handler_method }}</el-descriptions-item>
        <el-descriptions-item label="超时时间">{{ selectedJob.timeout_seconds }}秒</el-descriptions-item>
        <el-descriptions-item label="最大重试">{{ selectedJob.max_retries }}次</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="selectedJob.is_active ? 'success' : 'danger'">
            {{ selectedJob.is_active ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="成功次数">{{ selectedJob.success_count }}</el-descriptions-item>
        <el-descriptions-item label="失败次数">{{ selectedJob.failure_count }}</el-descriptions-item>
        <el-descriptions-item label="最后执行">{{ selectedJob.last_run_at || '从未执行' }}</el-descriptions-item>
        <el-descriptions-item label="下次执行">{{ selectedJob.next_run_at || '未安排' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ selectedJob.description || '无' }}</el-descriptions-item>
        <el-descriptions-item label="参数" :span="2">
          <pre>{{ JSON.stringify(selectedJob.parameters, null, 2) }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewJobDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 编辑任务对话框 -->
    <el-dialog v-model="editJobDialogVisible" title="编辑任务" width="600px">
      <el-form :model="editingJob" label-width="120px">
        <el-form-item label="任务名称" required>
          <el-input v-model="editingJob.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editingJob.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select v-model="editingJob.job_type" placeholder="选择类型">
            <el-option label="Cron表达式" value="cron"></el-option>
            <el-option label="固定间隔" value="interval"></el-option>
            <el-option label="一次性" value="once"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="调度表达式" required>
          <el-input v-model="editingJob.schedule_expression" placeholder="如：0 0 * * * 或 30s" />
        </el-form-item>
        <el-form-item label="处理器类" required>
          <el-input v-model="editingJob.handler_class" placeholder="如：com.example.JobHandler" />
        </el-form-item>
        <el-form-item label="处理器方法">
          <el-input v-model="editingJob.handler_method" placeholder="默认：execute" />
        </el-form-item>
        <el-form-item label="参数">
          <el-input v-model="editingJob.parameters" type="textarea" rows="4" placeholder='{"key": "value"}' />
        </el-form-item>
        <el-form-item label="超时时间(秒)">
          <el-input-number v-model="editingJob.timeout_seconds" :min="1" :max="3600" />
        </el-form-item>
        <el-form-item label="最大重试次数">
          <el-input-number v-model="editingJob.max_retries" :min="0" :max="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editJobDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditJob">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看模板对话框 -->
    <el-dialog v-model="viewTemplateDialogVisible" title="模板详情" width="800px">
      <el-descriptions :column="2" border v-if="selectedTemplate">
        <el-descriptions-item label="模板名称">{{ selectedTemplate.name }}</el-descriptions-item>
        <el-descriptions-item label="模板类型">{{ selectedTemplate.template_type }}</el-descriptions-item>
        <el-descriptions-item label="主题">{{ selectedTemplate.subject }}</el-descriptions-item>
        <el-descriptions-item label="HTML格式">
          <el-tag :type="selectedTemplate.is_html ? 'success' : 'info'">
            {{ selectedTemplate.is_html ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="使用次数">{{ selectedTemplate.usage_count }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="selectedTemplate.is_active ? 'success' : 'danger'">
            {{ selectedTemplate.is_active ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ selectedTemplate.description || '无' }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2">
          <div style="max-height: 200px; overflow-y: auto; white-space: pre-wrap; background: #f5f5f5; padding: 10px; border-radius: 4px;">{{ selectedTemplate.content }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="变量" :span="2">
          <pre>{{ JSON.stringify(selectedTemplate.variables, null, 2) }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewTemplateDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 编辑模板对话框 -->
    <el-dialog v-model="editTemplateDialogVisible" title="编辑模板" width="800px">
      <el-form :model="editingTemplate" label-width="120px">
        <el-form-item label="模板名称" required>
          <el-input v-model="editingTemplate.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editingTemplate.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="模板类型" required>
          <el-select v-model="editingTemplate.template_type" placeholder="选择类型">
            <el-option label="邮件" value="email"></el-option>
            <el-option label="短信" value="sms"></el-option>
            <el-option label="Webhook" value="webhook"></el-option>
            <el-option label="Telegram" value="telegram"></el-option>
            <el-option label="系统通知" value="system"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="主题" required>
          <el-input v-model="editingTemplate.subject" placeholder="通知主题" />
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input v-model="editingTemplate.content" type="textarea" rows="6" placeholder="通知内容，支持变量：{{variable_name}}" />
        </el-form-item>
        <el-form-item label="变量定义">
          <el-input v-model="editingTemplate.variables" type="textarea" rows="3" placeholder='[{"name": "user_name", "description": "用户名"}, {"name": "order_id", "description": "订单ID"}]' />
        </el-form-item>
        <el-form-item label="HTML格式" v-if="editingTemplate.template_type === 'email'">
          <el-switch v-model="editingTemplate.is_html" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editTemplateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

// 响应式数据
const activeTab = ref('jobs')
const overview = ref({})

// 定时任务
const jobs = ref([])
const jobFilters = reactive({
  job_type: '',
  is_active: null
})

// 通知模板
const templates = ref([])
const templateFilters = reactive({
  template_type: ''
})

// 通知队列
const queue = ref([])
const queuePage = ref(1)
const queuePageSize = ref(20)
const queueTotal = ref(0)
const queueFilters = reactive({
  status: '',
  delivery_method: ''
})

// 邮件配置
const emailConfigs = ref([])

// 统计数据
const stats = ref({})

// 对话框
const createJobDialogVisible = ref(false)
const createTemplateDialogVisible = ref(false)
const viewJobDialogVisible = ref(false)
const editJobDialogVisible = ref(false)
const viewTemplateDialogVisible = ref(false)
const editTemplateDialogVisible = ref(false)

// 当前选中的项目
const selectedJob = ref(null)
const selectedTemplate = ref(null)
const editingJob = reactive({
  id: '',
  name: '',
  description: '',
  job_type: '',
  schedule_expression: '',
  handler_class: '',
  handler_method: '',
  parameters: '{}',
  timeout_seconds: 300,
  max_retries: 3
})
const editingTemplate = reactive({
  id: '',
  name: '',
  description: '',
  template_type: '',
  subject: '',
  content: '',
  variables: '[]',
  is_html: false
})

// 表单
const jobForm = reactive({
  name: '',
  description: '',
  job_type: '',
  schedule_expression: '',
  handler_class: '',
  handler_method: '',
  parameters: '{}',
  timeout_seconds: 300,
  max_retries: 3
})

const templateForm = reactive({
  name: '',
  description: '',
  template_type: '',
  subject: '',
  content: '',
  variables: '[]',
  is_html: false
})

// 生命周期
onMounted(() => {
  fetchOverview()
  fetchJobs()
  fetchTemplates()
  fetchQueue()
  fetchEmailConfigs()
  fetchStats()
})

// 方法
const fetchOverview = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/overview')
    overview.value = response.data
  } catch (error) {
    // 静默处理错误，不显示在控制台
    // 显示空数据
    overview.value = {
      scheduledJobs: 0,
      templates: 0,
      todayNotifications: 0,
      pendingQueue: 0
    }
  }
}

const fetchJobs = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/jobs', {
      params: jobFilters
    })
    jobs.value = response.data
  } catch (error) {
    // 静默处理错误，不显示在控制台
    // 显示空数据
    jobs.value = []
  }
}

const fetchTemplates = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/templates', {
      params: templateFilters
    })
    templates.value = response.data
  } catch (error) {
    // 静默处理错误，不显示在控制台
    // 显示空数据
    templates.value = []
  }
}

const fetchQueue = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/queue', {
      params: {
        page: queuePage.value,
        limit: queuePageSize.value,
        ...queueFilters
      }
    })
    queue.value = response.data.notifications
    queueTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取通知队列失败')
  }
}

const fetchEmailConfigs = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/email-configs')
    emailConfigs.value = response.data
  } catch (error) {
    ElMessage.error('获取邮件配置失败')
  }
}

const fetchStats = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/automation/stats')
    stats.value = response.data
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

// 事件处理
const showCreateJobDialog = () => {
  createJobDialogVisible.value = true
}

const showCreateTemplateDialog = () => {
  createTemplateDialogVisible.value = true
}

const createJob = async () => {
  // 表单验证
  if (!jobForm.name || !jobForm.name.trim()) {
    ElMessage.warning('请输入任务名称')
    return
  }
  if (!jobForm.job_type) {
    ElMessage.warning('请选择任务类型')
    return
  }
  if (!jobForm.schedule_expression || !jobForm.schedule_expression.trim()) {
    ElMessage.warning('请输入调度表达式')
    return
  }
  if (!jobForm.handler_class || !jobForm.handler_class.trim()) {
    ElMessage.warning('请输入处理器类')
    return
  }

  try {
    // 验证参数JSON格式
    let parameters = {}
    try {
      parameters = JSON.parse(jobForm.parameters || '{}')
    } catch (e) {
      ElMessage.warning('参数格式不正确，请输入有效的JSON')
      return
    }

    // 通过API创建
    await axios.post('http://localhost:3000/api/automation/jobs', {
      ...jobForm,
      parameters: parameters,
      created_by: 1
    })

    ElMessage.success('定时任务创建成功')
    createJobDialogVisible.value = false

    // 重置表单
    Object.assign(jobForm, {
      name: '',
      description: '',
      job_type: '',
      schedule_expression: '',
      handler_class: '',
      handler_method: '',
      parameters: '{}',
      timeout_seconds: 300,
      max_retries: 3
    })

    // 刷新数据
    fetchJobs()
    fetchOverview()
  } catch (error) {
    console.error('创建定时任务失败:', error)
    ElMessage.error('创建定时任务失败')
  }
}

const createTemplate = async () => {
  // 表单验证
  if (!templateForm.name || !templateForm.name.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  if (!templateForm.template_type) {
    ElMessage.warning('请选择模板类型')
    return
  }
  if (!templateForm.subject || !templateForm.subject.trim()) {
    ElMessage.warning('请输入主题')
    return
  }
  if (!templateForm.content || !templateForm.content.trim()) {
    ElMessage.warning('请输入内容')
    return
  }

  try {
    // 验证变量JSON格式
    let variables = []
    try {
      variables = JSON.parse(templateForm.variables || '[]')
    } catch (e) {
      ElMessage.warning('变量格式不正确，请输入有效的JSON数组')
      return
    }

    // 通过API创建
    await axios.post('http://localhost:3000/api/automation/templates', {
      ...templateForm,
      variables: variables,
      created_by: 1
    })

    ElMessage.success('通知模板创建成功')
    createTemplateDialogVisible.value = false

    // 重置表单
    Object.assign(templateForm, {
      name: '',
      description: '',
      template_type: '',
      subject: '',
      content: '',
      variables: '[]',
      is_html: false
    })

    // 刷新数据
    fetchTemplates()
    fetchOverview()
  } catch (error) {
    console.error('创建通知模板失败:', error)
    ElMessage.error('创建通知模板失败')
  }
}

const runJobNow = async (job: any) => {
  try {
    await axios.post(`http://localhost:3000/api/automation/jobs/${job.id}/run`)
    ElMessage.success('任务已加入执行队列')
    fetchJobs()
  } catch (error) {
    console.error('执行任务失败:', error)
    ElMessage.error('执行任务失败')
  }
}

const toggleJobStatus = async (job: any) => {
  try {
    await axios.put(`http://localhost:3000/api/automation/jobs/${job.id}`, {
      is_active: !job.is_active
    })
    ElMessage.success(`任务已${job.is_active ? '禁用' : '启用'}`)
    fetchJobs()
  } catch (error) {
    console.error('更新任务状态失败:', error)
    ElMessage.error('更新任务状态失败')
  }
}

const testTemplate = async (template: any) => {
  try {
    await axios.post(`http://localhost:3000/api/automation/templates/${template.id}/test`, {
      recipient: 'test@example.com',
      variables: { username: '测试用户', site_name: 'Emby管理系统' }
    })
    ElMessage.success('测试通知已发送')
  } catch (error) {
    ElMessage.error('发送测试通知失败')
  }
}

const retryQueueItem = async (item: any) => {
  try {
    await axios.post(`http://localhost:3000/api/automation/queue/${item.id}/retry`)
    ElMessage.success('已重新加入队列')
    fetchQueue()
  } catch (error) {
    ElMessage.error('重试失败')
  }
}

const cancelQueueItem = async (item: any) => {
  try {
    await axios.post(`http://localhost:3000/api/automation/queue/${item.id}/cancel`)
    ElMessage.success('已取消发送')
    fetchQueue()
  } catch (error) {
    ElMessage.error('取消失败')
  }
}

const testEmailConfig = async (config: any) => {
  try {
    await axios.post(`http://localhost:3000/api/automation/email-configs/${config.id}/test`)
    ElMessage.success('测试邮件已发送')
  } catch (error) {
    ElMessage.error('测试邮件发送失败')
  }
}

// 工具方法
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getJobTypeLabel = (type: string) => {
  const labels = {
    'cron': 'Cron',
    'interval': '间隔',
    'once': '一次性'
  }
  return labels[type] || type
}

const getTemplateTypeLabel = (type: string) => {
  const labels = {
    'email': '邮件',
    'sms': '短信',
    'webhook': 'Webhook',
    'telegram': 'Telegram',
    'system': '系统通知'
  }
  return labels[type] || type
}

const getDeliveryMethodLabel = (method: string) => {
  const labels = {
    'email': '邮件',
    'sms': '短信',
    'webhook': 'Webhook',
    'telegram': 'Telegram',
    'system': '系统'
  }
  return labels[method] || method
}

const getPriorityType = (priority: string) => {
  const types = {
    'low': 'info',
    'normal': '',
    'high': 'warning',
    'urgent': 'danger'
  }
  return types[priority] || ''
}

const getPriorityLabel = (priority: string) => {
  const labels = {
    'low': '低',
    'normal': '普通',
    'high': '高',
    'urgent': '紧急'
  }
  return labels[priority] || priority
}

const getStatusType = (status: string) => {
  const types = {
    'pending': 'info',
    'processing': 'warning',
    'sent': 'success',
    'failed': 'danger',
    'cancelled': 'info'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels = {
    'pending': '待处理',
    'processing': '处理中',
    'sent': '已发送',
    'failed': '失败',
    'cancelled': '已取消'
  }
  return labels[status] || status
}

// 其他事件处理方法
const viewJob = (job: any) => {
  selectedJob.value = job
  viewJobDialogVisible.value = true
}

const editJob = (job: any) => {
  Object.assign(editingJob, {
    id: job.id,
    name: job.name,
    description: job.description,
    job_type: job.job_type,
    schedule_expression: job.schedule_expression,
    handler_class: job.handler_class,
    handler_method: job.handler_method,
    parameters: JSON.stringify(job.parameters || {}, null, 2),
    timeout_seconds: job.timeout_seconds,
    max_retries: job.max_retries
  })
  editJobDialogVisible.value = true
}

const saveEditJob = async () => {
  // 表单验证
  if (!editingJob.name || !editingJob.name.trim()) {
    ElMessage.warning('请输入任务名称')
    return
  }
  if (!editingJob.job_type) {
    ElMessage.warning('请选择任务类型')
    return
  }

  try {
    // 验证参数JSON格式
    let parameters = {}
    try {
      parameters = JSON.parse(editingJob.parameters || '{}')
    } catch (e) {
      ElMessage.warning('参数格式不正确，请输入有效的JSON')
      return
    }

    // 通过API更新
    await axios.put(`http://localhost:3000/api/automation/jobs/${editingJob.id}`, {
      name: editingJob.name,
      description: editingJob.description,
      job_type: editingJob.job_type,
      schedule_expression: editingJob.schedule_expression,
      handler_class: editingJob.handler_class,
      handler_method: editingJob.handler_method,
      parameters: parameters,
      timeout_seconds: editingJob.timeout_seconds,
      max_retries: editingJob.max_retries
    })

    ElMessage.success('任务更新成功')
    editJobDialogVisible.value = false
    fetchJobs()
  } catch (error) {
    console.error('更新任务失败:', error)
    ElMessage.error('更新任务失败')
  }
}

const viewTemplate = (template: any) => {
  selectedTemplate.value = template
  viewTemplateDialogVisible.value = true
}

const editTemplate = (template: any) => {
  Object.assign(editingTemplate, {
    id: template.id,
    name: template.name,
    description: template.description,
    template_type: template.template_type,
    subject: template.subject,
    content: template.content,
    variables: JSON.stringify(template.variables || [], null, 2),
    is_html: template.is_html
  })
  editTemplateDialogVisible.value = true
}

const saveEditTemplate = async () => {
  // 表单验证
  if (!editingTemplate.name || !editingTemplate.name.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  if (!editingTemplate.template_type) {
    ElMessage.warning('请选择模板类型')
    return
  }

  try {
    // 验证变量JSON格式
    let variables = []
    try {
      variables = JSON.parse(editingTemplate.variables || '[]')
    } catch (e) {
      ElMessage.warning('变量格式不正确，请输入有效的JSON数组')
      return
    }

    // 通过API更新
    await axios.put(`http://localhost:3000/api/automation/templates/${editingTemplate.id}`, {
      name: editingTemplate.name,
      description: editingTemplate.description,
      template_type: editingTemplate.template_type,
      subject: editingTemplate.subject,
      content: editingTemplate.content,
      variables: variables,
      is_html: editingTemplate.is_html
    })

    ElMessage.success('模板更新成功')
    editTemplateDialogVisible.value = false
    fetchTemplates()
  } catch (error) {
    console.error('更新模板失败:', error)
    ElMessage.error('更新模板失败')
  }
}

const deleteTemplate = async (template: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个模板吗？', '确认操作')
    await axios.delete(`http://localhost:3000/api/automation/templates/${template.id}`)
    ElMessage.success('模板删除成功')
    fetchTemplates()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除模板失败')
    }
  }
}

const viewQueueItem = (item: any) => {
  ElMessage.info(`查看队列项: ${item.id}`)
}

const clearQueue = async () => {
  try {
    await ElMessageBox.confirm('确定要清空队列吗？', '确认操作')
    await axios.post('http://localhost:3000/api/automation/queue/clear')
    ElMessage.success('队列已清空')
    fetchQueue()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('清空队列失败')
    }
  }
}

const showCreateEmailConfigDialog = () => {
  ElMessage.info('创建邮件配置')
}

const editEmailConfig = (config: any) => {
  ElMessage.info(`编辑邮件配置: ${config.name}`)
}

const setDefaultEmailConfig = async (config: any) => {
  try {
    await axios.put(`http://localhost:3000/api/automation/email-configs/${config.id}`, {
      is_default: true
    })
    ElMessage.success('默认配置已更新')
    fetchEmailConfigs()
  } catch (error) {
    ElMessage.error('更新默认配置失败')
  }
}

const deleteEmailConfig = async (config: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个邮件配置吗？', '确认操作')
    await axios.delete(`http://localhost:3000/api/automation/email-configs/${config.id}`)
    ElMessage.success('邮件配置删除成功')
    fetchEmailConfigs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除邮件配置失败')
    }
  }
}
</script>

<style scoped>
.automation-management {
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

.automation-tabs {
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.chart-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 20px;
  margin-top: 20px;
}

.chart-container h4 {
  margin: 0 0 15px 0;
  color: #303133;
}
</style>
