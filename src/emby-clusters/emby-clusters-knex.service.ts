import { Injectable, NotFoundException, BadRequestException, Logger, Inject } from '@nestjs/common';
import { Knex } from 'knex';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto, EmbyClusterHealthDto } from './dto/create-emby-cluster.dto';
import { CreateSyncFailureDto, SyncFailureDto } from './dto/sync-failure.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EmbyClustersKnexService {
  private readonly logger = new Logger(EmbyClustersKnexService.name);

  constructor(
    @Inject('DATABASE_CONNECTION') private readonly knex: Knex,
    private httpService: HttpService,
  ) {}

  async create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<any> {
    // 验证Emby服务器连接
    await this.validateEmbyConnection(createEmbyClusterDto.url, createEmbyClusterDto.api_key);

    const [id] = await this.knex('emby_clusters').insert({
      name: createEmbyClusterDto.name,
      url: createEmbyClusterDto.url,
      api_key: createEmbyClusterDto.api_key,
      status: createEmbyClusterDto.status || 'active',
      priority: createEmbyClusterDto.priority || 0,
      notes: createEmbyClusterDto.notes || '',
      max_users: createEmbyClusterDto.max_users || 100,
      current_users: 0,
      cpu_usage: 0,
      memory_usage: 0,
      bandwidth_usage: 0,
      active_streams: 0,
      load_balance_strategy: createEmbyClusterDto.load_balance_strategy || 'round_robin',
      auto_sync: createEmbyClusterDto.auto_sync !== false,
      region: createEmbyClusterDto.region || '',
      is_online: true,
      response_time: 0,
      created_at: this.knex.fn.now(),
      updated_at: this.knex.fn.now()
    });

    // 立即进行健康检查
    await this.performHealthCheck(id);

    return this.findOne(id);
  }

  async findAll(): Promise<any[]> {
    return this.knex('emby_clusters')
      .select('*')
      .orderBy('priority', 'desc')
      .orderBy('created_at', 'asc');
  }

  async findOne(id: number): Promise<any> {
    const cluster = await this.knex('emby_clusters')
      .where({ id })
      .first();

    if (!cluster) {
      throw new NotFoundException(`Emby cluster with ID ${id} not found`);
    }

    // 获取关联的账户数量
    const accountCount = await this.knex('emby_accounts')
      .where({ cluster_id: id })
      .count('* as count')
      .first();

    cluster.account_count = accountCount?.count || 0;

    return cluster;
  }

  async update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<any> {
    const cluster = await this.findOne(id);

    // 如果更新了URL或API Key，验证连接
    if (updateEmbyClusterDto.url || updateEmbyClusterDto.api_key) {
      const url = updateEmbyClusterDto.url || cluster.url;
      const apiKey = updateEmbyClusterDto.api_key || cluster.api_key;
      await this.validateEmbyConnection(url, apiKey);
    }

    const updateData: any = {
      ...updateEmbyClusterDto,
      updated_at: this.knex.fn.now()
    };

    await this.knex('emby_clusters')
      .where({ id })
      .update(updateData);

    // 更新后进行健康检查
    await this.performHealthCheck(id);

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const cluster = await this.findOne(id);
    
    // 检查是否有关联的Emby账户
    if (cluster.account_count > 0) {
      throw new BadRequestException('Cannot delete cluster with existing Emby accounts');
    }

    await this.knex('emby_clusters')
      .where({ id })
      .delete();
  }

  async getActiveCluster(): Promise<any> {
    const clusters = await this.knex('emby_clusters')
      .where({ status: 'active', is_online: true })
      .orderBy('priority', 'desc')
      .orderBy('current_users', 'asc');

    if (clusters.length === 0) {
      throw new NotFoundException('No active Emby clusters available');
    }

    // 根据负载均衡策略选择集群
    return this.selectClusterByStrategy(clusters);
  }

  private selectClusterByStrategy(clusters: any[]): any {
    if (clusters.length === 1) {
      return clusters[0];
    }

    const strategy = clusters[0].load_balance_strategy || 'round_robin';

    switch (strategy) {
      case 'least_users':
        return clusters.reduce((prev, current) => 
          prev.current_users <= current.current_users ? prev : current
        );

      case 'least_load':
        return clusters.reduce((prev, current) => {
          const prevLoad = prev.cpu_usage + prev.memory_usage;
          const currentLoad = current.cpu_usage + current.memory_usage;
          return prevLoad <= currentLoad ? prev : current;
        });

      case 'priority':
        return clusters[0]; // 已按优先级排序

      case 'round_robin':
      default:
        // 简单的轮询实现
        const now = Date.now();
        const index = Math.floor(now / 1000) % clusters.length;
        return clusters[index];
    }
  }

  async performHealthCheck(clusterId?: number): Promise<void> {
    const clusters = clusterId
      ? [await this.findOne(clusterId)]
      : await this.knex('emby_clusters').where({ status: 'active' }).select('*');

    for (const cluster of clusters) {
      try {
        const startTime = Date.now();
        const response = await firstValueFrom(
          this.httpService.get(`${cluster.url}/System/Info`, {
            headers: { 'X-Emby-Token': cluster.api_key },
            timeout: 10000
          })
        );
        const responseTime = Date.now() - startTime;

        const healthData: any = {
          is_online: true,
          response_time: responseTime,
          server_info: JSON.stringify(response.data),
          version: response.data?.Version
        };

        // 获取系统统计信息
        try {
          const statsResponse = await firstValueFrom(
            this.httpService.get(`${cluster.url}/System/ActivityLog/Entries`, {
              headers: { 'X-Emby-Token': cluster.api_key },
              timeout: 5000
            })
          );

          // 这里可以解析更多统计信息
          healthData.current_users = response.data?.ActiveConnections || 0;
        } catch (error: any) {
          this.logger.warn(`Failed to get stats for cluster ${cluster.id}: ${error.message}`);
        }

        await this.updateClusterHealth(cluster.id, healthData);

      } catch (error: any) {
        this.logger.error(`Health check failed for cluster ${cluster.id}: ${error.message}`);
        
        await this.updateClusterHealth(cluster.id, {
          is_online: false,
          response_time: 0
        });
      }
    }
  }

  private async updateClusterHealth(clusterId: number, healthData: any): Promise<void> {
    await this.knex('emby_clusters')
      .where({ id: clusterId })
      .update({
        ...healthData,
        last_health_check: this.knex.fn.now(),
        updated_at: this.knex.fn.now()
      });
  }

  private async validateEmbyConnection(url: string, apiKey: string): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${url}/System/Info`, {
          headers: { 'X-Emby-Token': apiKey },
          timeout: 10000
        })
      );

      if (!response.data || !response.data.Id) {
        throw new Error('Invalid Emby server response');
      }
    } catch (error: any) {
      throw new BadRequestException(`Failed to connect to Emby server: ${error.message}`);
    }
  }

  async syncAllClusters(): Promise<void> {
    const clusters = await this.knex('emby_clusters')
      .where({ auto_sync: true, status: 'active' });

    for (const cluster of clusters) {
      try {
        await this.syncClusterUsers(cluster);
      } catch (error: any) {
        this.logger.error(`Failed to sync cluster ${cluster.id}: ${error.message}`);
      }
    }
  }

  private async syncClusterUsers(cluster: any): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${cluster.url}/Users`, {
          headers: { 'X-Emby-Token': cluster.api_key },
          timeout: 10000
        })
      );

      const userCount = response.data?.length || 0;
      await this.knex('emby_clusters')
        .where({ id: cluster.id })
        .update({
          current_users: userCount,
          updated_at: this.knex.fn.now()
        });

    } catch (error: any) {
      this.logger.error(`Failed to sync users for cluster ${cluster.id}: ${error.message}`);
    }
  }

  async getClusterStats(): Promise<any> {
    const clusters = await this.findAll();

    const totalClusters = clusters.length;
    const activeClusters = clusters.filter((c: any) => c.status === 'active' && c.is_online).length;
    const totalUsers = clusters.reduce((sum: number, c: any) => sum + (c.current_users || 0), 0);
    const totalStreams = clusters.reduce((sum: number, c: any) => sum + (c.active_streams || 0), 0);

    return {
      totalClusters,
      activeClusters,
      totalUsers,
      totalStreams,
      clusters: clusters.map((cluster: any) => ({
        id: cluster.id,
        name: cluster.name,
        status: cluster.status,
        is_online: cluster.is_online,
        current_users: cluster.current_users,
        max_users: cluster.max_users,
        cpu_usage: cluster.cpu_usage,
        memory_usage: cluster.memory_usage,
        response_time: cluster.response_time
      }))
    };
  }

  // ==================== 用户同步功能 ====================

  /**
   * 创建Emby用户到指定集群
   */
  async createEmbyUserOnCluster(clusterId: number, userData: any): Promise<any> {
    const cluster = await this.findOne(clusterId);

    if (!cluster.is_online) {
      throw new BadRequestException(`Cluster ${cluster.name} is offline`);
    }

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${cluster.url}/Users/New`, {
          Name: userData.username,
          Password: userData.password || this.generateRandomPassword()
        }, {
          headers: {
            'X-Emby-Token': cluster.api_key,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        })
      );

      this.logger.log(`User ${userData.username} created on cluster ${cluster.name}`);
      return response.data;
    } catch (error: any) {
      this.logger.error(`Failed to create user on cluster ${clusterId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * 同步用户到所有在线集群
   */
  async syncUserToAllClusters(userData: any, embyAccountId?: number): Promise<any> {
    const clusters = await this.knex('emby_clusters')
      .where({ status: 'active', auto_sync: true })
      .select('*');

    const results = {
      success: [],
      failed: [],
      total: clusters.length
    };

    for (const cluster of clusters) {
      try {
        if (!cluster.is_online) {
          // 记录失败，等待后续补偿
          await this.recordSyncFailure({
            cluster_id: cluster.id,
            operation_type: 'create_user',
            emby_account_id: embyAccountId,
            user_data: userData,
            error_message: 'Cluster is offline'
          });
          results.failed.push({
            cluster_id: cluster.id,
            cluster_name: cluster.name,
            error: 'Cluster is offline'
          });
          continue;
        }

        const embyUser = await this.createEmbyUserOnCluster(cluster.id, userData);
        results.success.push({
          cluster_id: cluster.id,
          cluster_name: cluster.name,
          emby_user_id: embyUser.Id
        });

      } catch (error: any) {
        // 记录失败，等待后续补偿
        await this.recordSyncFailure({
          cluster_id: cluster.id,
          operation_type: 'create_user',
          emby_account_id: embyAccountId,
          user_data: userData,
          error_message: error.message
        });

        results.failed.push({
          cluster_id: cluster.id,
          cluster_name: cluster.name,
          error: error.message
        });
      }
    }

    this.logger.log(`User sync completed: ${results.success.length} success, ${results.failed.length} failed`);
    return results;
  }

  /**
   * 更新用户到所有集群
   */
  async updateUserOnAllClusters(embyUserId: string, userData: any, embyAccountId?: number): Promise<any> {
    const clusters = await this.knex('emby_clusters')
      .where({ status: 'active', auto_sync: true, is_online: true })
      .select('*');

    const results = {
      success: [],
      failed: [],
      total: clusters.length
    };

    for (const cluster of clusters) {
      try {
        const response = await firstValueFrom(
          this.httpService.post(`${cluster.url}/Users/${embyUserId}`, userData, {
            headers: {
              'X-Emby-Token': cluster.api_key,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          })
        );

        results.success.push({
          cluster_id: cluster.id,
          cluster_name: cluster.name
        });

      } catch (error: any) {
        await this.recordSyncFailure({
          cluster_id: cluster.id,
          operation_type: 'update_user',
          emby_account_id: embyAccountId,
          user_data: { emby_user_id: embyUserId, ...userData },
          error_message: error.message
        });

        results.failed.push({
          cluster_id: cluster.id,
          cluster_name: cluster.name,
          error: error.message
        });
      }
    }

    return results;
  }

  // ==================== 失败记录和补偿 ====================

  /**
   * 记录同步失败
   */
  async recordSyncFailure(failureDto: CreateSyncFailureDto): Promise<void> {
    try {
      // 确保sync_failures表存在
      const tableExists = await this.knex.schema.hasTable('sync_failures');
      if (!tableExists) {
        await this.createSyncFailuresTable();
      }

      await this.knex('sync_failures').insert({
        cluster_id: failureDto.cluster_id,
        operation_type: failureDto.operation_type,
        emby_account_id: failureDto.emby_account_id,
        user_data: JSON.stringify(failureDto.user_data),
        error_message: failureDto.error_message,
        retry_count: 0,
        status: 'pending',
        created_at: this.knex.fn.now(),
        updated_at: this.knex.fn.now()
      });

      this.logger.warn(`Sync failure recorded for cluster ${failureDto.cluster_id}: ${failureDto.operation_type}`);
    } catch (error: any) {
      this.logger.error(`Failed to record sync failure: ${error.message}`);
    }
  }

  /**
   * 创建sync_failures表
   */
  private async createSyncFailuresTable(): Promise<void> {
    try {
      await this.knex.schema.createTable('sync_failures', (table) => {
        table.increments('id').primary();
        table.integer('cluster_id').unsigned().notNullable();
        table.enum('operation_type', ['create_user', 'update_user', 'delete_user', 'update_policy', 'reset_password']).notNullable();
        table.integer('emby_account_id').unsigned().nullable();
        table.json('user_data').notNullable();
        table.text('error_message').nullable();
        table.integer('retry_count').unsigned().notNullable().defaultTo(0);
        table.enum('status', ['pending', 'retrying', 'failed', 'completed']).notNullable().defaultTo('pending');
        table.timestamp('last_retry_at').nullable();
        table.timestamp('created_at').defaultTo(this.knex.fn.now());
        table.timestamp('updated_at').defaultTo(this.knex.fn.now());

        table.index('cluster_id');
        table.index('status');
        table.index('operation_type');
        table.index('emby_account_id');
      });

      this.logger.log('sync_failures table created successfully');
    } catch (error: any) {
      this.logger.error(`Failed to create sync_failures table: ${error.message}`);
    }
  }

  /**
   * 获取待补偿的失败记录
   */
  async getPendingSyncFailures(limit: number = 100): Promise<SyncFailureDto[]> {
    const tableExists = await this.knex.schema.hasTable('sync_failures');
    if (!tableExists) {
      return [];
    }

    const knex = this.knex; // Store reference for use in nested function
    const failures = await this.knex('sync_failures')
      .where('status', 'pending')
      .orWhere(function() {
        this.where('status', 'retrying')
          .where('retry_count', '<', 5)
          .where('last_retry_at', '<', knex.raw('DATE_SUB(NOW(), INTERVAL 5 MINUTE)'));
      })
      .limit(limit)
      .select('*');

    return failures.map((f: any) => ({
      ...f,
      user_data: typeof f.user_data === 'string' ? JSON.parse(f.user_data) : f.user_data
    }));
  }

  /**
   * 重试失败的同步操作
   */
  async retrySyncFailure(failureId: number): Promise<boolean> {
    const failure = await this.knex('sync_failures')
      .where({ id: failureId })
      .first();

    if (!failure) {
      return false;
    }

    const cluster = await this.knex('emby_clusters')
      .where({ id: failure.cluster_id })
      .first();

    if (!cluster || !cluster.is_online) {
      this.logger.warn(`Cluster ${failure.cluster_id} is still offline, skipping retry`);
      return false;
    }

    try {
      const userData = typeof failure.user_data === 'string'
        ? JSON.parse(failure.user_data)
        : failure.user_data;

      switch (failure.operation_type) {
        case 'create_user':
          await this.createEmbyUserOnCluster(cluster.id, userData);
          break;
        case 'update_user':
          await firstValueFrom(
            this.httpService.post(`${cluster.url}/Users/${userData.emby_user_id}`, userData, {
              headers: { 'X-Emby-Token': cluster.api_key },
              timeout: 10000
            })
          );
          break;
        // 其他操作类型...
      }

      // 标记为完成
      await this.knex('sync_failures')
        .where({ id: failureId })
        .update({
          status: 'completed',
          updated_at: this.knex.fn.now()
        });

      this.logger.log(`Sync failure ${failureId} retried successfully`);
      return true;

    } catch (error: any) {
      // 更新重试次数
      await this.knex('sync_failures')
        .where({ id: failureId })
        .update({
          retry_count: this.knex.raw('retry_count + 1'),
          status: failure.retry_count >= 4 ? 'failed' : 'retrying',
          last_retry_at: this.knex.fn.now(),
          error_message: error.message,
          updated_at: this.knex.fn.now()
        });

      this.logger.error(`Failed to retry sync failure ${failureId}: ${error.message}`);
      return false;
    }
  }

  /**
   * 批量重试失败的同步操作
   */
  async retryAllPendingFailures(): Promise<any> {
    const failures = await this.getPendingSyncFailures(50);

    const results = {
      success: 0,
      failed: 0,
      skipped: 0,
      total: failures.length
    };

    for (const failure of failures) {
      const success = await this.retrySyncFailure(failure.id!);
      if (success) {
        results.success++;
      } else {
        results.failed++;
      }
    }

    this.logger.log(`Retry completed: ${results.success} success, ${results.failed} failed, total: ${results.total}`);
    return results;
  }

  // ==================== 辅助方法 ====================

  /**
   * 生成随机密码
   */
  private generateRandomPassword(): string {
    return Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();
  }

  /**
   * 清理旧的同步失败记录
   */
  async cleanupOldSyncFailures(daysToKeep: number = 30): Promise<number> {
    const tableExists = await this.knex.schema.hasTable('sync_failures');
    if (!tableExists) {
      return 0;
    }

    const deleted = await this.knex('sync_failures')
      .where('status', 'completed')
      .where('created_at', '<', this.knex.raw(`DATE_SUB(NOW(), INTERVAL ${daysToKeep} DAY)`))
      .delete();

    this.logger.log(`Cleaned up ${deleted} old sync failure records`);
    return deleted;
  }
}

