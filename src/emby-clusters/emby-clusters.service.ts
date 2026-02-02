import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { EmbyCluster } from './emby-clusters.entity';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto, EmbyClusterHealthDto } from './dto/create-emby-cluster.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EmbyClustersService {
  private readonly logger = new Logger(EmbyClustersService.name);

  constructor(
    @InjectRepository(EmbyCluster)
    private embyClustersRepository: Repository<EmbyCluster>,
    private httpService: HttpService,
  ) {}

  async create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<EmbyCluster> {
    // 验证Emby服务器连接
    await this.validateEmbyConnection(createEmbyClusterDto.url, createEmbyClusterDto.api_key);

    const cluster = this.embyClustersRepository.create(createEmbyClusterDto);
    const savedCluster = await this.embyClustersRepository.save(cluster);

    // 立即进行健康检查
    await this.performHealthCheck(savedCluster.id);

    return savedCluster;
  }

  async findAll(): Promise<EmbyCluster[]> {
    return this.embyClustersRepository.find({
      order: { priority: 'DESC', created_at: 'ASC' }
    });
  }

  async findOne(id: number): Promise<EmbyCluster> {
    const cluster = await this.embyClustersRepository.findOne({
      where: { id },
      relations: ['emby_accounts']
    });

    if (!cluster) {
      throw new NotFoundException(`Emby cluster with ID ${id} not found`);
    }

    return cluster;
  }

  async update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<EmbyCluster> {
    const cluster = await this.findOne(id);

    // 如果更新了URL或API Key，验证连接
    if (updateEmbyClusterDto.url || updateEmbyClusterDto.api_key) {
      const url = updateEmbyClusterDto.url || cluster.url;
      const apiKey = updateEmbyClusterDto.api_key || cluster.api_key;
      await this.validateEmbyConnection(url, apiKey);
    }

    Object.assign(cluster, updateEmbyClusterDto);
    const updatedCluster = await this.embyClustersRepository.save(cluster);

    // 更新后进行健康检查
    await this.performHealthCheck(id);

    return updatedCluster;
  }

  async remove(id: number): Promise<void> {
    const cluster = await this.findOne(id);
    
    // 检查是否有关联的Emby账户
    if (cluster.emby_accounts && cluster.emby_accounts.length > 0) {
      throw new BadRequestException('Cannot delete cluster with existing Emby accounts');
    }

    await this.embyClustersRepository.remove(cluster);
  }

  async getActiveCluster(): Promise<EmbyCluster> {
    const clusters = await this.embyClustersRepository.find({
      where: { status: 'active', is_online: true },
      order: { priority: 'DESC', current_users: 'ASC' }
    });

    if (clusters.length === 0) {
      throw new NotFoundException('No active Emby clusters available');
    }

    // 根据负载均衡策略选择集群
    return this.selectClusterByStrategy(clusters);
  }

  private selectClusterByStrategy(clusters: EmbyCluster[]): EmbyCluster {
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
      : await this.findAll();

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

        const healthData: Partial<EmbyClusterHealthDto> = {
          is_online: true,
          response_time: responseTime,
          server_info: response.data,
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
        } catch (error) {
          this.logger.warn(`Failed to get stats for cluster ${cluster.id}: ${error.message}`);
        }

        await this.updateClusterHealth(cluster.id, healthData);

      } catch (error) {
        this.logger.error(`Health check failed for cluster ${cluster.id}: ${error.message}`);
        
        await this.updateClusterHealth(cluster.id, {
          is_online: false,
          response_time: 0
        });
      }
    }
  }

  private async updateClusterHealth(clusterId: number, healthData: Partial<EmbyClusterHealthDto>): Promise<void> {
    await this.embyClustersRepository.update(clusterId, {
      ...healthData,
      last_health_check: new Date()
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
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Emby server: ${error.message}`);
    }
  }

  async syncAllClusters(): Promise<void> {
    const clusters = await this.embyClustersRepository.find({
      where: { auto_sync: true, status: 'active' }
    });

    for (const cluster of clusters) {
      try {
        await this.syncClusterUsers(cluster);
      } catch (error) {
        this.logger.error(`Failed to sync cluster ${cluster.id}: ${error.message}`);
      }
    }
  }

  private async syncClusterUsers(cluster: EmbyCluster): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${cluster.url}/Users`, {
          headers: { 'X-Emby-Token': cluster.api_key },
          timeout: 10000
        })
      );

      const userCount = response.data?.length || 0;
      await this.embyClustersRepository.update(cluster.id, {
        current_users: userCount
      });

    } catch (error) {
      this.logger.error(`Failed to sync users for cluster ${cluster.id}: ${error.message}`);
    }
  }

  async getClusterStats(): Promise<any> {
    const clusters = await this.findAll();

    const totalClusters = clusters.length;
    const activeClusters = clusters.filter(c => c.status === 'active' && c.is_online).length;
    const totalUsers = clusters.reduce((sum, c) => sum + c.current_users, 0);
    const totalStreams = clusters.reduce((sum, c) => sum + c.active_streams, 0);

    return {
      totalClusters,
      activeClusters,
      totalUsers,
      totalStreams,
      clusters: clusters.map(cluster => ({
        id: cluster.id,
        name: cluster.name,
        status: cluster.status,
        is_online: cluster.is_online,
        current_users: cluster.current_users,
        max_users: cluster.max_users,
        cpu_usage: cluster.cpu_usage,
        memory_usage: cluster.memory_usage,
        active_streams: cluster.active_streams,
        response_time: cluster.response_time,
        region: cluster.region
      }))
    };
  }

  async createEmbyUser(clusterId: number, userData: any): Promise<any> {
    const cluster = await this.findOne(clusterId);

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${cluster.url}/Users/New`, userData, {
          headers: {
            'X-Emby-Token': cluster.api_key,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to create user on cluster ${clusterId}: ${error.message}`);
      throw new BadRequestException(`Failed to create user on Emby server: ${error.message}`);
    }
  }

  async updateEmbyUser(clusterId: number, userId: string, userData: any): Promise<any> {
    const cluster = await this.findOne(clusterId);

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${cluster.url}/Users/${userId}`, userData, {
          headers: {
            'X-Emby-Token': cluster.api_key,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to update user on cluster ${clusterId}: ${error.message}`);
      throw new BadRequestException(`Failed to update user on Emby server: ${error.message}`);
    }
  }

  async deleteEmbyUser(clusterId: number, userId: string): Promise<void> {
    const cluster = await this.findOne(clusterId);

    try {
      await firstValueFrom(
        this.httpService.delete(`${cluster.url}/Users/${userId}`, {
          headers: { 'X-Emby-Token': cluster.api_key },
          timeout: 10000
        })
      );
    } catch (error) {
      this.logger.error(`Failed to delete user on cluster ${clusterId}: ${error.message}`);
      throw new BadRequestException(`Failed to delete user on Emby server: ${error.message}`);
    }
  }

  async syncUserToAllClusters(userData: any, excludeClusterId?: number): Promise<void> {
    const whereCondition: any = {
      status: 'active',
      auto_sync: true
    };

    if (excludeClusterId) {
      whereCondition.id = Not(excludeClusterId);
    }

    const clusters = await this.embyClustersRepository.find({
      where: whereCondition
    });

    const syncPromises = clusters.map(async (cluster) => {
      try {
        await this.createEmbyUser(cluster.id, userData);
        this.logger.log(`Successfully synced user to cluster ${cluster.id}`);
      } catch (error) {
        this.logger.error(`Failed to sync user to cluster ${cluster.id}: ${error.message}`);
      }
    });

    await Promise.allSettled(syncPromises);
  }
}
