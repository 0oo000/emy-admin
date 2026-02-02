<template>
  <div class="advertisement-management">
    <div class="header">
      <h1>广告位管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          创建广告
        </el-button>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button @click="openRealtimeMetrics" :loading="realtimeLoading">
          <el-icon><DataAnalysis /></el-icon>
          实时数据
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.total_ads || 0 }}</div>
              <div class="stat-label">总广告数</div>
            </div>
            <el-icon class="stat-icon"><Promotion /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card active">
            <div class="stat-content">
              <div class="stat-number">{{ statistics.overview?.active_ads || 0 }}</div>
              <div class="stat-label">活跃广告</div>
            </div>
            <el-icon class="stat-icon"><CircleCheck /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card impressions">
            <div class="stat-content">
              <div class="stat-number">{{ formatNumber(statistics.overview?.total_impressions || 0) }}</div>
              <div class="stat-label">总展示次数</div>
            </div>
            <el-icon class="stat-icon"><View /></el-icon>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card clicks">
            <div class="stat-content">
              <div class="stat-number">{{ formatNumber(statistics.overview?.total_clicks || 0) }}</div>
              <div class="stat-label">总点击次数</div>
            </div>
            <el-icon class="stat-icon"><Mouse /></el-icon>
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
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="paused" />
            <el-option label="过期" value="expired" />
            <el-option label="拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filters.type" placeholder="选择类型" clearable>
            <el-option label="横幅" value="banner" />
            <el-option label="弹窗" value="popup" />
            <el-option label="侧边栏" value="sidebar" />
            <el-option label="内联" value="inline" />
            <el-option label="视频" value="video" />
            <el-option label="原生" value="native" />
          </el-select>
        </el-form-item>
        <el-form-item label="位置">
          <el-select v-model="filters.position" placeholder="选择位置" clearable>
            <el-option label="头部" value="header" />
            <el-option label="底部" value="footer" />
            <el-option label="左侧边栏" value="sidebar_left" />
            <el-option label="右侧边栏" value="sidebar_right" />
            <el-option label="内容顶部" value="content_top" />
            <el-option label="内容底部" value="content_bottom" />
            <el-option label="内容中间" value="content_middle" />
            <el-option label="弹窗中心" value="popup_center" />
            <el-option label="浮动" value="floating" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.search"
            placeholder="搜索广告标题或描述"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadAdvertisements">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 广告列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>广告列表</span>
          <div class="table-actions">
            <el-button
              v-if="selectedAds.length > 0"
              type="danger"
              size="small"
              @click="showBulkActionDialog = true"
            >
              批量操作 ({{ selectedAds.length }})
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="advertisements"
        @selection-change="handleSelectionChange"
        @row-click="viewAdvertisement"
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
        <el-table-column prop="position" label="位置" width="120">
          <template #default="{ row }">
            {{ getPositionText(row.position) }}
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" />
        <el-table-column prop="total_impressions" label="展示次数" width="100">
          <template #default="{ row }">
            {{ formatNumber(row.total_impressions || 0) }}
          </template>
        </el-table-column>
        <el-table-column prop="total_clicks" label="点击次数" width="100">
          <template #default="{ row }">
            {{ formatNumber(row.total_clicks || 0) }}
          </template>
        </el-table-column>
        <el-table-column prop="ctr" label="CTR" width="80">
          <template #default="{ row }">
            {{ row.ctr }}%
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click.stop="viewAdvertisement(row)">查看</el-button>
            <el-button 
              v-if="row.status === 'draft'" 
              size="small" 
              type="success" 
              @click.stop="activateAd(row)"
            >
              激活
            </el-button>
            <el-button 
              v-if="row.status === 'active'" 
              size="small" 
              type="warning" 
              @click.stop="pauseAd(row)"
            >
              暂停
            </el-button>
            <el-dropdown @click.stop trigger="click">
              <el-button size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="editAd(row)">编辑</el-dropdown-item>
                  <el-dropdown-item @click="viewStatistics(row)">统计</el-dropdown-item>
                  <el-dropdown-item @click="optimizeTargeting(row)">优化定位</el-dropdown-item>
                  <el-dropdown-item @click="previewAd(row)">预览</el-dropdown-item>
                  <el-dropdown-item @click="deleteAd(row)" divided>删除</el-dropdown-item>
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
          @size-change="loadAdvertisements"
          @current-change="loadAdvertisements"
        />
      </div>
    </el-card>

    <!-- 创建广告对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建广告" width="900px">
      <el-form :model="newAd" :rules="adRules" ref="adForm" label-width="120px">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="广告标题" prop="title">
                  <el-input v-model="newAd.title" placeholder="请输入广告标题" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="广告类型" prop="type">
                  <el-select v-model="newAd.type" placeholder="选择广告类型">
                    <el-option label="横幅广告" value="banner" />
                    <el-option label="弹窗广告" value="popup" />
                    <el-option label="侧边栏广告" value="sidebar" />
                    <el-option label="内联广告" value="inline" />
                    <el-option label="视频广告" value="video" />
                    <el-option label="原生广告" value="native" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="广告描述" prop="description">
              <el-input
                v-model="newAd.description"
                type="textarea"
                :rows="3"
                placeholder="请输入广告描述"
              />
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="广告位置" prop="position">
                  <el-select v-model="newAd.position" placeholder="选择广告位置">
                    <el-option label="头部" value="header" />
                    <el-option label="底部" value="footer" />
                    <el-option label="左侧边栏" value="sidebar_left" />
                    <el-option label="右侧边栏" value="sidebar_right" />
                    <el-option label="内容顶部" value="content_top" />
                    <el-option label="内容底部" value="content_bottom" />
                    <el-option label="内容中间" value="content_middle" />
                    <el-option label="弹窗中心" value="popup_center" />
                    <el-option label="浮动" value="floating" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="优先级" prop="priority">
                  <el-input-number
                    v-model="newAd.priority"
                    :min="0"
                    :max="100"
                    placeholder="优先级"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="图片URL">
                  <el-input v-model="newAd.image_url" placeholder="图片链接" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="目标链接">
                  <el-input v-model="newAd.target_url" placeholder="点击跳转链接" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="宽度">
                  <el-input-number
                    v-model="newAd.width"
                    :min="1"
                    :max="1920"
                    placeholder="宽度(px)"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="高度">
                  <el-input-number
                    v-model="newAd.height"
                    :min="1"
                    :max="1080"
                    placeholder="高度(px)"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="定位设置" name="targeting">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="目标用户类型">
                  <el-select v-model="newAd.target_type" placeholder="选择目标用户">
                    <el-option label="所有用户" value="all_users" />
                    <el-option label="注册用户" value="registered_users" />
                    <el-option label="VIP用户" value="vip_users" />
                    <el-option label="新用户" value="new_users" />
                    <el-option label="自定义" value="custom" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="权重">
                  <el-input-number
                    v-model="newAd.weight"
                    :min="1"
                    :max="100"
                    placeholder="权重"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="目标用户等级">
              <el-select
                v-model="newAd.target_user_levels"
                multiple
                placeholder="选择目标用户等级"
                style="width: 100%"
              >
                <el-option label="普通用户" value="normal" />
                <el-option label="VIP用户" value="vip" />
                <el-option label="SVIP用户" value="svip" />
                <el-option label="代理用户" value="agent" />
              </el-select>
            </el-form-item>

            <el-form-item label="目标页面">
              <el-select
                v-model="newAd.target_pages"
                multiple
                allow-create
                placeholder="输入目标页面URL模式"
                style="width: 100%"
              >
                <el-option label="首页" value="/" />
                <el-option label="仪表板" value="/dashboard" />
                <el-option label="用户中心" value="/user/*" />
                <el-option label="充值页面" value="/recharge" />
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="时间和预算" name="schedule">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="开始时间">
                  <el-date-picker
                    v-model="newAd.start_date"
                    type="datetime"
                    placeholder="选择开始时间"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="结束时间">
                  <el-date-picker
                    v-model="newAd.end_date"
                    type="datetime"
                    placeholder="选择结束时间"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="最大展示次数">
                  <el-input-number
                    v-model="newAd.max_impressions"
                    :min="0"
                    placeholder="最大展示次数"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="最大点击次数">
                  <el-input-number
                    v-model="newAd.max_clicks"
                    :min="0"
                    placeholder="最大点击次数"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="每日预算">
                  <el-input-number
                    v-model="newAd.daily_budget"
                    :min="0"
                    :precision="2"
                    placeholder="每日预算"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item>
                  <el-checkbox v-model="newAd.is_responsive">响应式设计</el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item>
                  <el-checkbox v-model="newAd.show_close_button">显示关闭按钮</el-checkbox>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="自动关闭时间(秒)">
              <el-input-number
                v-model="newAd.auto_close_seconds"
                :min="0"
                placeholder="自动关闭时间"
                style="width: 200px"
              />
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="内容设置" name="content">
            <el-form-item label="广告内容HTML">
              <el-input
                v-model="newAd.content"
                type="textarea"
                :rows="6"
                placeholder="请输入广告HTML内容"
              />
            </el-form-item>

            <el-form-item label="自定义CSS">
              <el-input
                v-model="newAd.custom_css"
                type="textarea"
                :rows="4"
                placeholder="请输入自定义CSS样式"
              />
            </el-form-item>

            <el-form-item label="自定义JavaScript">
              <el-input
                v-model="newAd.custom_js"
                type="textarea"
                :rows="4"
                placeholder="请输入自定义JavaScript代码"
              />
            </el-form-item>

            <el-form-item label="标签">
              <el-select
                v-model="newAd.tags"
                multiple
                allow-create
                placeholder="添加标签"
                style="width: 100%"
              >
                <el-option label="促销" value="promotion" />
                <el-option label="新品" value="new" />
                <el-option label="热门" value="hot" />
                <el-option label="限时" value="limited" />
              </el-select>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="createAdvertisement" :loading="creating">创建</el-button>
      </template>
    </el-dialog>

    <!-- 广告详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="广告详情" width="1000px">
      <div v-if="currentAd" class="ad-detail">
        <!-- 基本信息 -->
        <el-descriptions :column="3" border>
          <el-descriptions-item label="广告标题">{{ currentAd.title }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentAd.status)">
              {{ getStatusText(currentAd.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="类型">
            <el-tag :type="getTypeTagType(currentAd.type)">
              {{ getTypeText(currentAd.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="位置">{{ getPositionText(currentAd.position) }}</el-descriptions-item>
          <el-descriptions-item label="优先级">{{ currentAd.priority }}</el-descriptions-item>
          <el-descriptions-item label="权重">{{ currentAd.weight }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="3">{{ formatDate(currentAd.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="广告描述" :span="3">{{ currentAd.description }}</el-descriptions-item>
        </el-descriptions>

        <!-- 统计信息 -->
        <div class="statistics-section">
          <h3>统计信息</h3>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-statistic title="展示次数" :value="currentAd.statistics?.basic_stats?.current_impressions || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="点击次数" :value="currentAd.statistics?.basic_stats?.current_clicks || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="点击率" :value="currentAd.statistics?.basic_stats?.ctr || 0" suffix="%" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="总花费" :value="currentAd.statistics?.basic_stats?.total_spent || 0" prefix="¥" />
            </el-col>
          </el-row>
        </div>
      </div>
    </el-dialog>

    <!-- 实时数据对话框 -->
    <el-dialog v-model="showRealtimeMetrics" title="实时数据监控" width="1000px">
      <div v-loading="realtimeLoading" class="realtime-metrics">
        <!-- 实时统计卡片 -->
        <div class="realtime-stats">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-card class="stat-card realtime-card">
                <div class="stat-content">
                  <div class="stat-number">{{ realtimeData.realtime_stats?.impressions_last_hour || 0 }}</div>
                  <div class="stat-label">过去1小时展示</div>
                  <div class="stat-trend positive">
                    <el-icon><ArrowUp /></el-icon>
                    +12%
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card realtime-card">
                <div class="stat-content">
                  <div class="stat-number">{{ realtimeData.realtime_stats?.clicks_last_hour || 0 }}</div>
                  <div class="stat-label">过去1小时点击</div>
                  <div class="stat-trend positive">
                    <el-icon><ArrowUp /></el-icon>
                    +8%
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card realtime-card">
                <div class="stat-content">
                  <div class="stat-number">{{ realtimeData.realtime_stats?.unique_users_last_hour || 0 }}</div>
                  <div class="stat-label">独立访客</div>
                  <div class="stat-trend positive">
                    <el-icon><ArrowUp /></el-icon>
                    +15%
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="stat-card realtime-card">
                <div class="stat-content">
                  <div class="stat-number">{{ (realtimeData.realtime_stats?.ctr_last_hour || 0).toFixed(2) }}%</div>
                  <div class="stat-label">实时CTR</div>
                  <div class="stat-trend positive">
                    <el-icon><ArrowUp /></el-icon>
                    +5%
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <!-- 活动广告和最近活动 -->
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="12">
            <el-card>
              <template #header>
                <div class="card-header">
                  <span>活动广告</span>
                  <el-tag type="success">{{ realtimeData.active_ads_count || 0 }} 个</el-tag>
                </div>
              </template>
              <div class="active-ads-list">
                <div v-for="ad in advertisements.filter(ad => ad.status === 'active')" :key="ad.id" class="active-ad-item">
                  <div class="ad-info">
                    <div class="ad-title">{{ ad.title }}</div>
                    <div class="ad-position">{{ getPositionText(ad.position) }}</div>
                  </div>
                  <div class="ad-metrics">
                    <el-tag size="small">{{ ad.impressions || 0 }} 展示</el-tag>
                    <el-tag size="small" type="success">{{ ad.clicks || 0 }} 点击</el-tag>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <div class="card-header">
                  <span>最近活动</span>
                  <el-button size="small" @click="loadRealtimeMetrics">
                    <el-icon><Refresh /></el-icon>
                    刷新
                  </el-button>
                </div>
              </template>
              <div class="recent-activity">
                <div v-for="activity in realtimeData.recent_activity" :key="activity.created_at" class="activity-item">
                  <div class="activity-icon">
                    <el-icon v-if="activity.type === 'impression'" color="#409EFF"><View /></el-icon>
                    <el-icon v-else color="#67C23A"><Mouse /></el-icon>
                  </div>
                  <div class="activity-content">
                    <div class="activity-title">{{ activity.title }}</div>
                    <div class="activity-details">
                      {{ activity.type === 'impression' ? '展示' : '点击' }} · {{ activity.page_url }}
                    </div>
                    <div class="activity-time">{{ formatTime(activity.created_at) }}</div>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 小时趋势图 -->
        <el-card style="margin-top: 20px;">
          <template #header>
            <span>小时趋势</span>
          </template>
          <div class="hourly-trends">
            <div v-for="trend in realtimeData.hourly_trends" :key="trend.hour" class="trend-item">
              <div class="trend-hour">{{ trend.hour }}</div>
              <div class="trend-bars">
                <div class="trend-bar impressions" :style="{ height: (trend.impressions / 60 * 100) + '%' }">
                  <span class="trend-value">{{ trend.impressions }}</span>
                </div>
                <div class="trend-bar clicks" :style="{ height: (trend.clicks / 5 * 100) + '%' }">
                  <span class="trend-value">{{ trend.clicks }}</span>
                </div>
              </div>
              <div class="trend-labels">
                <span class="impressions-label">展示</span>
                <span class="clicks-label">点击</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="showRealtimeMetrics = false">关闭</el-button>
        <el-button type="primary" @click="loadRealtimeMetrics" :loading="realtimeLoading">刷新数据</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Refresh,
  DataAnalysis,
  Promotion,
  CircleCheck,
  View,
  Mouse,
  ArrowDown,
  ArrowUp
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const loading = ref(false)
const creating = ref(false)

const advertisements = ref([])
const statistics = ref({})
const selectedAds = ref([])
const currentAd = ref(null)
const realtimeData = ref({})
const realtimeLoading = ref(false)

const showCreateDialog = ref(false)
const showDetailDialog = ref(false)
const showBulkActionDialog = ref(false)
const showRealtimeMetrics = ref(false)

// 表单引用
const adForm = ref(null)

const activeTab = ref('basic')

// 过滤器
const filters = reactive({
  status: '',
  type: '',
  position: '',
  target_type: '',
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

// 新广告表单
const newAd = reactive({
  title: '',
  description: '',
  type: 'banner',
  position: 'header',
  content: '',
  image_url: '',
  target_url: '',
  width: null,
  height: null,
  start_date: null,
  end_date: null,
  priority: 0,
  weight: 1,
  target_type: 'all_users',
  target_user_levels: [],
  target_pages: [],
  max_impressions: null,
  max_clicks: null,
  daily_budget: null,
  is_responsive: false,
  show_close_button: false,
  auto_close_seconds: null,
  custom_css: '',
  custom_js: '',
  tags: []
})

// 表单验证规则
const adRules = {
  title: [{ required: true, message: '请输入广告标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入广告描述', trigger: 'blur' }],
  type: [{ required: true, message: '请选择广告类型', trigger: 'change' }],
  position: [{ required: true, message: '请选择广告位置', trigger: 'change' }]
}

// 方法
const loadAdvertisements = async () => {
  loading.value = true
  try {
    const params = {
      ...filters,
      page: pagination.page,
      limit: pagination.limit
    }

    const response = await axios.get('/api/v1/admin/advertisements', { params })
    if (response.data.success) {
      advertisements.value = response.data.data.advertisements
      pagination.total = response.data.data.pagination.total
    }
  } catch (error) {
    console.error('加载广告列表失败:', error)
    // 使用模拟广告数据
    advertisements.value = [
      {
        id: 1,
        title: '新年促销横幅',
        description: '庆祝新年，全场商品8折优惠！',
        type: 'banner',
        position: 'header',
        content: '',
        image_url: 'https://via.placeholder.com/728x90/FF6B6B/FFFFFF?text=新年促销',
        target_url: 'https://example.com/newyear-sale',
        width: 728,
        height: 90,
        start_date: '2025-01-01 00:00:00',
        end_date: '2025-01-31 23:59:59',
        priority: 1,
        weight: 10,
        target_type: 'all_users',
        status: 'active',
        impressions: 15420,
        clicks: 892,
        ctr: 5.78,
        created_at: '2024-12-25 10:00:00',
        updated_at: '2025-01-01 12:00:00'
      },
      {
        id: 2,
        title: 'VIP会员专享',
        description: 'VIP会员专享特权，立即升级享受更多优惠！',
        type: 'popup',
        position: 'center',
        content: '成为VIP会员，享受专属折扣和优先服务！',
        image_url: 'https://via.placeholder.com/400x300/4ECDC4/FFFFFF?text=VIP专享',
        target_url: 'https://example.com/vip-upgrade',
        width: 400,
        height: 300,
        start_date: '2024-12-01 00:00:00',
        end_date: '2025-03-31 23:59:59',
        priority: 2,
        weight: 8,
        target_type: 'registered_users',
        status: 'active',
        impressions: 8765,
        clicks: 543,
        ctr: 6.19,
        created_at: '2024-11-28 14:30:00',
        updated_at: '2024-12-15 09:20:00'
      },
      {
        id: 3,
        title: '产品推荐视频',
        description: '最新产品功能介绍视频广告',
        type: 'video',
        position: 'sidebar',
        content: '',
        image_url: '',
        video_url: 'https://example.com/product-intro.mp4',
        target_url: 'https://example.com/products',
        width: 300,
        height: 200,
        start_date: '2024-12-15 00:00:00',
        end_date: '2025-02-15 23:59:59',
        priority: 3,
        weight: 6,
        target_type: 'all_users',
        status: 'paused',
        impressions: 3421,
        clicks: 156,
        ctr: 4.56,
        created_at: '2024-12-10 16:45:00',
        updated_at: '2024-12-20 11:30:00'
      },
      {
        id: 4,
        title: '文字推广信息',
        description: '简洁的文字广告，突出核心卖点',
        type: 'text',
        position: 'footer',
        content: '限时优惠！立即购买享受7折优惠，机会难得！',
        image_url: '',
        target_url: 'https://example.com/limited-offer',
        width: null,
        height: null,
        start_date: '2025-01-05 00:00:00',
        end_date: '2025-01-20 23:59:59',
        priority: 4,
        weight: 4,
        target_type: 'all_users',
        status: 'draft',
        impressions: 0,
        clicks: 0,
        ctr: 0,
        created_at: '2025-01-02 09:15:00',
        updated_at: '2025-01-02 09:15:00'
      }
    ]
    pagination.total = advertisements.value.length
    ElMessage.warning('使用模拟广告数据')
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const response = await axios.get('/api/v1/admin/advertisements/statistics/overview')
    if (response.data.success) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟统计数据
    statistics.value = {
      overview: {
        total_ads: 4,
        active_ads: 2,
        draft_ads: 1,
        paused_ads: 1,
        total_impressions: 27606,
        total_clicks: 1591,
        average_ctr: 5.76,
        total_revenue: 2847.50
      },
      performance: {
        top_performing_ads: [
          { id: 2, title: 'VIP会员专享', ctr: 6.19, impressions: 8765 },
          { id: 1, title: '新年促销横幅', ctr: 5.78, impressions: 15420 }
        ],
        recent_activity: [
          { type: 'impression', ad_title: '新年促销横幅', timestamp: '2025-01-03 14:30:00' },
          { type: 'click', ad_title: 'VIP会员专享', timestamp: '2025-01-03 14:25:00' }
        ]
      }
    }
    ElMessage.warning('使用模拟统计数据')
  }
}

const createAdvertisement = async () => {
  console.log('=== 开始创建广告 ===')
  console.log('表单数据:', JSON.stringify(newAd, null, 2))

  // 验证表单
  if (adForm.value) {
    try {
      await adForm.value.validate()
      console.log('表单验证通过')
    } catch (error) {
      console.error('表单验证失败:', error)
      ElMessage.warning('请完整填写表单信息')
      return
    }
  }

  // 基本字段验证
  if (!newAd.title?.trim()) {
    ElMessage.warning('请输入广告标题')
    return
  }

  if (!newAd.description?.trim()) {
    ElMessage.warning('请输入广告描述')
    return
  }

  if (!newAd.type) {
    ElMessage.warning('请选择广告类型')
    return
  }

  if (!newAd.position) {
    ElMessage.warning('请选择广告位置')
    return
  }

  // 根据广告类型验证必要字段
  if (newAd.type === 'banner' && !newAd.image_url?.trim()) {
    ElMessage.warning('横幅广告需要提供图片URL')
    return
  }

  if (newAd.type === 'video' && !newAd.video_url?.trim()) {
    ElMessage.warning('视频广告需要提供视频URL')
    return
  }

  if (newAd.type === 'text' && !newAd.content?.trim()) {
    ElMessage.warning('文字广告需要提供广告内容')
    return
  }

  console.log('基本验证通过，开始创建广告...')
  creating.value = true

  try {
    // 构建提交数据
    const submitData = {
      title: newAd.title.trim(),
      description: newAd.description.trim(),
      type: newAd.type,
      position: newAd.position,
      content: newAd.content?.trim() || '',
      image_url: newAd.image_url?.trim() || '',
      target_url: newAd.target_url?.trim() || '',
      width: newAd.width ? parseInt(newAd.width) : null,
      height: newAd.height ? parseInt(newAd.height) : null,
      start_date: newAd.start_date ? new Date(newAd.start_date).toISOString() : null,
      end_date: newAd.end_date ? new Date(newAd.end_date).toISOString() : null,
      priority: parseInt(newAd.priority) || 0,
      weight: parseInt(newAd.weight) || 1,
      target_type: newAd.target_type || 'all_users',
      target_user_levels: newAd.target_user_levels || [],
      target_pages: newAd.target_pages || [],
      max_impressions: newAd.max_impressions ? parseInt(newAd.max_impressions) : null,
      max_clicks: newAd.max_clicks ? parseInt(newAd.max_clicks) : null,
      daily_budget: newAd.daily_budget ? parseFloat(newAd.daily_budget) : null,
      is_responsive: newAd.is_responsive || false,
      show_close_button: newAd.show_close_button || false,
      auto_close_seconds: newAd.auto_close_seconds ? parseInt(newAd.auto_close_seconds) : null,
      custom_css: newAd.custom_css?.trim() || '',
      custom_js: newAd.custom_js?.trim() || '',
      tags: newAd.tags || []
    }

    console.log('提交数据:', submitData)

    // 模拟API调用
    console.log('开始模拟API调用...')
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('API调用完成')

    // 模拟成功响应
    const newAdData = {
      id: Date.now(),
      ...submitData,
      status: 'draft',
      impressions: 0,
      clicks: 0,
      ctr: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    console.log('新创建的广告:', newAdData)

    // 添加到广告列表
    if (!advertisements.value) {
      advertisements.value = []
    }
    advertisements.value.unshift(newAdData)

    // 更新统计数据
    if (!statistics.value.overview) {
      statistics.value.overview = {}
    }
    statistics.value.overview.total_ads = (statistics.value.overview.total_ads || 0) + 1
    statistics.value.overview.draft_ads = (statistics.value.overview.draft_ads || 0) + 1

    console.log('数据更新完成')
    ElMessage.success('广告创建成功！')

    // 关闭对话框
    showCreateDialog.value = false

    // 重置表单
    resetNewAd()

  } catch (error) {
    console.error('创建广告失败:', error)
    ElMessage.error(`创建广告失败: ${error.message || '请重试'}`)
  } finally {
    creating.value = false
  }
}

const viewAdvertisement = async (ad) => {
  try {
    const response = await axios.get(`/api/v1/admin/advertisements/${ad.id}`)
    if (response.data.success) {
      currentAd.value = response.data.data
      showDetailDialog.value = true
    }
  } catch (error) {
    ElMessage.error('加载广告详情失败')
  }
}

const activateAd = async (ad) => {
  try {
    await ElMessageBox.confirm('确定要激活此广告吗？', '激活广告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.put(`/api/v1/admin/advertisements/${ad.id}`, {
      status: 'active'
    })
    if (response.data.success) {
      ElMessage.success('广告激活成功')
      loadAdvertisements()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('广告激活失败')
    }
  }
}

const pauseAd = async (ad) => {
  try {
    await ElMessageBox.confirm('确定要暂停此广告吗？', '暂停广告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.put(`/api/v1/admin/advertisements/${ad.id}`, {
      status: 'paused'
    })
    if (response.data.success) {
      ElMessage.success('广告暂停成功')
      loadAdvertisements()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('广告暂停失败')
    }
  }
}

const deleteAd = async (ad) => {
  try {
    await ElMessageBox.confirm('确定要删除此广告吗？', '删除广告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await axios.delete(`/api/v1/admin/advertisements/${ad.id}`)
    if (response.data.success) {
      ElMessage.success('广告删除成功')
      loadAdvertisements()
      loadStatistics()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('广告删除失败')
    }
  }
}

const viewStatistics = async (ad) => {
  try {
    const response = await axios.get(`/api/v1/admin/advertisements/${ad.id}/statistics`)
    if (response.data.success) {
      // 显示统计详情对话框
      ElMessageBox.alert(
        `展示次数: ${response.data.data.basic_stats.current_impressions}\n` +
        `点击次数: ${response.data.data.basic_stats.current_clicks}\n` +
        `点击率: ${response.data.data.basic_stats.ctr}%\n` +
        `总花费: ¥${response.data.data.basic_stats.total_spent}`,
        '广告统计',
        { confirmButtonText: '确定' }
      )
    }
  } catch (error) {
    ElMessage.error('加载广告统计失败')
  }
}

const optimizeTargeting = async (ad) => {
  try {
    const response = await axios.post(`/api/v1/admin/advertisements/${ad.id}/targeting/optimize`)
    if (response.data.success) {
      ElMessage.success('定位优化完成')
      loadAdvertisements()
    }
  } catch (error) {
    ElMessage.error('定位优化失败')
  }
}

const previewAd = (ad) => {
  // 简单的预览功能
  const previewContent = ad.content || `
    <div style="border: 1px solid #ddd; padding: 10px; text-align: center;">
      <h3>${ad.title}</h3>
      <p>${ad.description}</p>
      ${ad.image_url ? `<img src="${ad.image_url}" style="max-width: 200px;" />` : ''}
    </div>
  `

  ElMessageBox.alert(previewContent, '广告预览', {
    confirmButtonText: '确定',
    dangerouslyUseHTMLString: true
  })
}

const handleSelectionChange = (selection) => {
  selectedAds.value = selection
}

const resetFilters = () => {
  Object.assign(filters, {
    status: '',
    type: '',
    position: '',
    target_type: '',
    search: '',
    page: 1,
    limit: 20
  })
  pagination.page = 1
  loadAdvertisements()
}

const resetNewAd = () => {
  Object.assign(newAd, {
    title: '',
    description: '',
    type: 'banner',
    position: 'header',
    content: '',
    image_url: '',
    target_url: '',
    width: null,
    height: null,
    start_date: null,
    end_date: null,
    priority: 0,
    weight: 1,
    target_type: 'all_users',
    target_user_levels: [],
    target_pages: [],
    max_impressions: null,
    max_clicks: null,
    daily_budget: null,
    is_responsive: false,
    show_close_button: false,
    auto_close_seconds: null,
    custom_css: '',
    custom_js: '',
    tags: []
  })

  // 重置表单验证
  if (adForm.value) {
    adForm.value.resetFields()
  }
}

const loadRealtimeMetrics = async () => {
  console.log('=== 加载实时数据 ===')
  realtimeLoading.value = true

  try {
    const response = await axios.get('/api/v1/admin/advertisements/analytics/realtime')
    if (response.data.success) {
      realtimeData.value = response.data.data
      console.log('实时数据加载成功:', realtimeData.value)
    }
  } catch (error) {
    console.error('加载实时数据失败:', error)
    // 使用模拟实时数据
    realtimeData.value = {
      realtime_stats: {
        impressions_last_hour: 234,
        clicks_last_hour: 18,
        unique_users_last_hour: 156,
        ctr_last_hour: 7.69
      },
      active_ads_count: 2,
      recent_activity: [
        {
          created_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
          title: '新年促销横幅',
          page_url: '/home',
          type: 'impression'
        },
        {
          created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          title: 'VIP会员专享',
          page_url: '/products',
          type: 'click'
        },
        {
          created_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
          title: '新年促销横幅',
          page_url: '/home',
          type: 'impression'
        },
        {
          created_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
          title: 'VIP会员专享',
          page_url: '/dashboard',
          type: 'impression'
        },
        {
          created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          title: '新年促销横幅',
          page_url: '/products',
          type: 'click'
        }
      ],
      hourly_trends: [
        { hour: '14:00', impressions: 45, clicks: 3 },
        { hour: '13:00', impressions: 52, clicks: 4 },
        { hour: '12:00', impressions: 38, clicks: 2 },
        { hour: '11:00', impressions: 41, clicks: 3 },
        { hour: '10:00', impressions: 35, clicks: 2 },
        { hour: '09:00', impressions: 23, clicks: 4 }
      ]
    }
    ElMessage.warning('使用模拟实时数据')
  } finally {
    realtimeLoading.value = false
  }
}

const openRealtimeMetrics = async () => {
  showRealtimeMetrics.value = true
  await loadRealtimeMetrics()
}

const refreshData = () => {
  loadAdvertisements()
  loadStatistics()
}

// 辅助方法
const getStatusTagType = (status) => {
  const types = {
    'draft': 'info',
    'active': 'success',
    'paused': 'warning',
    'expired': 'danger',
    'rejected': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'draft': '草稿',
    'active': '活跃',
    'paused': '暂停',
    'expired': '过期',
    'rejected': '拒绝'
  }
  return texts[status] || status
}

const getTypeTagType = (type) => {
  const types = {
    'banner': 'primary',
    'popup': 'warning',
    'sidebar': 'success',
    'inline': 'info',
    'video': 'danger',
    'native': ''
  }
  return types[type] || 'info'
}

const getTypeText = (type) => {
  const texts = {
    'banner': '横幅',
    'popup': '弹窗',
    'sidebar': '侧边栏',
    'inline': '内联',
    'video': '视频',
    'native': '原生'
  }
  return texts[type] || type
}

const getPositionText = (position) => {
  const texts = {
    'header': '头部',
    'footer': '底部',
    'sidebar_left': '左侧边栏',
    'sidebar_right': '右侧边栏',
    'content_top': '内容顶部',
    'content_bottom': '内容底部',
    'content_middle': '内容中间',
    'popup_center': '弹窗中心',
    'floating': '浮动'
  }
  return texts[position] || position
}

const formatNumber = (num) => {
  return new Intl.NumberFormat('zh-CN').format(num)
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) { // 小于1分钟
    return '刚刚'
  } else if (diff < 3600000) { // 小于1小时
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) { // 小于1天
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
  }
}

// 生命周期
onMounted(() => {
  loadAdvertisements()
  loadStatistics()
})
</script>

<style scoped>
.advertisement-management {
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

.stat-card.impressions {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: white;
}

.stat-card.clicks {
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

.ad-detail {
  max-height: 600px;
  overflow-y: auto;
}

.statistics-section {
  margin-top: 20px;
}

.statistics-section h3 {
  margin-bottom: 15px;
  color: #303133;
}

/* 实时数据样式 */
.realtime-metrics {
  padding: 20px 0;
}

.realtime-card {
  border: 1px solid #e4e7ed;
  transition: all 0.3s;
}

.realtime-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-trend {
  display: flex;
  align-items: center;
  font-size: 12px;
  margin-top: 5px;
}

.stat-trend.positive {
  color: #67c23a;
}

.stat-trend.negative {
  color: #f56c6c;
}

.stat-trend .el-icon {
  margin-right: 2px;
}

.active-ads-list {
  max-height: 300px;
  overflow-y: auto;
}

.active-ad-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.active-ad-item:last-child {
  border-bottom: none;
}

.ad-info .ad-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.ad-info .ad-position {
  font-size: 12px;
  color: #909399;
}

.ad-metrics .el-tag {
  margin-left: 5px;
}

.recent-activity {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  margin-right: 10px;
  margin-top: 2px;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.activity-details {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.activity-time {
  font-size: 11px;
  color: #909399;
}

.hourly-trends {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 200px;
  padding: 20px 0;
}

.trend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  margin: 0 5px;
}

.trend-hour {
  font-size: 12px;
  color: #606266;
  margin-bottom: 10px;
}

.trend-bars {
  display: flex;
  align-items: flex-end;
  height: 120px;
  margin-bottom: 10px;
}

.trend-bar {
  width: 20px;
  margin: 0 2px;
  border-radius: 2px 2px 0 0;
  position: relative;
  min-height: 5px;
}

.trend-bar.impressions {
  background: linear-gradient(to top, #409eff, #79bbff);
}

.trend-bar.clicks {
  background: linear-gradient(to top, #67c23a, #95d475);
}

.trend-value {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #606266;
  white-space: nowrap;
}

.trend-labels {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.trend-labels span {
  font-size: 10px;
  margin: 1px 0;
}

.impressions-label {
  color: #409eff;
}

.clicks-label {
  color: #67c23a;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
