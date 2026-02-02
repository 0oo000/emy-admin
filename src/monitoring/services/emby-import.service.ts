import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EmbyImportJob } from '../entities/emby-import-job.entity';
import { EmbyImportDetail } from '../entities/emby-import-detail.entity';
import { User } from '../../users/users.entity';
import { EmbyAccount } from '../../emby-accounts/emby-accounts.entity';
import { EmbyCluster } from '../../emby-clusters/emby-clusters.entity';

@Injectable()
export class EmbyImportService {
  private readonly logger = new Logger(EmbyImportService.name);

  constructor(
    @InjectRepository(EmbyImportJob)
    private jobRepository: Repository<EmbyImportJob>,
    @InjectRepository(EmbyImportDetail)
    private detailRepository: Repository<EmbyImportDetail>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(EmbyAccount)
    private embyAccountRepository: Repository<EmbyAccount>,
    @InjectRepository(EmbyCluster)
    private embyClusterRepository: Repository<EmbyCluster>,
  ) {}

  async startImportJob(
    embyServerId: number,
    jobType: 'full_import' | 'incremental_import' | 'sync_update',
    startedBy: number,
    config: any = {}
  ): Promise<EmbyImportJob> {
    const job = this.jobRepository.create({
      emby_server_id: embyServerId,
      job_type: jobType,
      status: 'pending',
      import_config: config,
      started_by: startedBy,
      started_at: new Date(),
    });

    const savedJob = await this.jobRepository.save(job);
    
    // 异步执行导入任务
    this.executeImportJob(savedJob.id).catch(error => {
      this.logger.error(`导入任务执行失败: ${savedJob.id}`, error);
    });

    return savedJob;
  }

  async executeImportJob(jobId: number) {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      throw new Error('导入任务不存在');
    }

    try {
      job.status = 'running';
      await this.jobRepository.save(job);

      const embyServer = await this.embyClusterRepository.findOne({
        where: { id: job.emby_server_id },
      });

      if (!embyServer) {
        throw new Error('Emby服务器不存在');
      }

      // 获取Emby服务器上的用户列表
      const embyUsers = await this.fetchEmbyUsers(embyServer);
      
      job.total_users = embyUsers.length;
      await this.jobRepository.save(job);

      let processedCount = 0;
      let importedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;
      let failedCount = 0;

      for (const embyUser of embyUsers) {
        try {
          const result = await this.processEmbyUser(job, embyUser, embyServer);
          
          switch (result.action) {
            case 'imported':
              importedCount++;
              break;
            case 'updated':
              updatedCount++;
              break;
            case 'skipped':
              skippedCount++;
              break;
            case 'failed':
              failedCount++;
              break;
          }

          processedCount++;
          
          // 每处理10个用户更新一次进度
          if (processedCount % 10 === 0) {
            job.processed_users = processedCount;
            job.imported_users = importedCount;
            job.updated_users = updatedCount;
            job.skipped_users = skippedCount;
            job.failed_users = failedCount;
            await this.jobRepository.save(job);
          }

        } catch (error) {
          failedCount++;
          this.logger.error(`处理Emby用户失败: ${embyUser.Id}`, error);
          
          // 记录失败详情
          await this.detailRepository.save({
            job_id: job.id,
            emby_user_id: embyUser.Id,
            emby_username: embyUser.Name,
            emby_email: embyUser.Email || '',
            action_taken: 'failed',
            error_message: error.message,
            emby_user_data: embyUser,
          });
        }
      }

      // 完成任务
      job.status = 'completed';
      job.processed_users = processedCount;
      job.imported_users = importedCount;
      job.updated_users = updatedCount;
      job.skipped_users = skippedCount;
      job.failed_users = failedCount;
      job.completed_at = new Date();

    } catch (error) {
      job.status = 'failed';
      job.error_log = error.message;
      job.completed_at = new Date();
      this.logger.error(`导入任务失败: ${jobId}`, error);
    }

    await this.jobRepository.save(job);
  }

  async fetchEmbyUsers(embyServer: EmbyCluster): Promise<any[]> {
    // 这里应该调用Emby API获取用户列表
    // 暂时返回模拟数据
    return [
      {
        Id: 'emby_user_1',
        Name: 'testuser1',
        Email: 'test1@example.com',
        IsAdministrator: false,
        IsHidden: false,
        IsDisabled: false,
        DateCreated: '2024-01-01T00:00:00Z',
        LastLoginDate: '2024-01-15T10:30:00Z',
        Configuration: {
          PlayDefaultAudioTrack: true,
          SubtitleLanguagePreference: '',
          DisplayMissingEpisodes: false,
        },
      },
      {
        Id: 'emby_user_2',
        Name: 'testuser2',
        Email: 'test2@example.com',
        IsAdministrator: false,
        IsHidden: false,
        IsDisabled: false,
        DateCreated: '2024-01-02T00:00:00Z',
        LastLoginDate: '2024-01-16T14:20:00Z',
      },
    ];
  }

  async processEmbyUser(job: EmbyImportJob, embyUser: any, embyServer: EmbyCluster) {
    const detail = this.detailRepository.create({
      job_id: job.id,
      emby_user_id: embyUser.Id,
      emby_username: embyUser.Name,
      emby_email: embyUser.Email || '',
      emby_user_data: embyUser,
    });

    try {
      // 检查是否已存在对应的本地用户
      let localUser = await this.findLocalUserByEmbyUser(embyUser);
      
      if (localUser) {
        // 用户已存在，检查是否需要更新
        if (job.job_type === 'sync_update' || job.job_type === 'full_import') {
          await this.updateLocalUserFromEmby(localUser, embyUser);
          detail.local_user_id = localUser.id;
          detail.action_taken = 'updated';
          detail.reason = '更新现有用户信息';
        } else {
          detail.local_user_id = localUser.id;
          detail.action_taken = 'skipped';
          detail.reason = '用户已存在，跳过导入';
        }
      } else {
        // 创建新用户
        if (job.job_type === 'incremental_import' || job.job_type === 'full_import') {
          localUser = await this.createLocalUserFromEmby(embyUser, embyServer);
          detail.local_user_id = localUser.id;
          detail.action_taken = 'imported';
          detail.reason = '创建新用户';
        } else {
          detail.action_taken = 'skipped';
          detail.reason = '同步模式，不创建新用户';
        }
      }

    } catch (error) {
      detail.action_taken = 'failed';
      detail.error_message = error.message;
      detail.reason = '处理用户时发生错误';
    }

    await this.detailRepository.save(detail);
    return detail;
  }

  async findLocalUserByEmbyUser(embyUser: any): Promise<User | null> {
    // 尝试通过邮箱匹配
    if (embyUser.Email) {
      const userByEmail = await this.userRepository.findOne({
        where: { email: embyUser.Email },
      });
      if (userByEmail) return userByEmail;
    }

    // 尝试通过用户名匹配
    const userByUsername = await this.userRepository.findOne({
      where: { username: embyUser.Name },
    });
    if (userByUsername) return userByUsername;

    // 尝试通过Emby账户匹配
    const embyAccount = await this.embyAccountRepository.findOne({
      where: { emby_user_id: embyUser.Id },
      relations: ['user'],
    });
    if (embyAccount) return embyAccount.user;

    return null;
  }

  async createLocalUserFromEmby(embyUser: any, embyServer: EmbyCluster): Promise<User> {
    // 创建本地用户
    const user = this.userRepository.create({
      username: embyUser.Name,
      email: embyUser.Email || `${embyUser.Name}@imported.local`,
      password: 'imported_user', // 应该生成随机密码
      status: embyUser.IsDisabled ? 'suspended' : 'active',
      created_at: new Date(embyUser.DateCreated),
    });

    const savedUser = await this.userRepository.save(user);

    // 创建对应的Emby账户记录
    const embyAccount = this.embyAccountRepository.create({
      user_id: savedUser.id,
      emby_user_id: embyUser.Id,
      emby_username: embyUser.Name,
      emby_server_id: embyServer.id,
      status: embyUser.IsDisabled ? 'suspended' : 'active',
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 默认30天
      created_at: new Date(),
    });

    await this.embyAccountRepository.save(embyAccount);

    return savedUser;
  }

  async updateLocalUserFromEmby(localUser: User, embyUser: any) {
    // 更新用户信息
    if (embyUser.Email && embyUser.Email !== localUser.email) {
      localUser.email = embyUser.Email;
    }

    if (embyUser.IsDisabled && localUser.status === 'active') {
      localUser.status = 'suspended';
    } else if (!embyUser.IsDisabled && localUser.status === 'suspended') {
      localUser.status = 'active';
    }

    await this.userRepository.save(localUser);

    // 更新对应的Emby账户状态
    await this.embyAccountRepository.update(
      { user_id: localUser.id, emby_user_id: embyUser.Id },
      { 
        status: embyUser.IsDisabled ? 'suspended' : 'active',
        emby_username: embyUser.Name,
      }
    );
  }

  async getImportJobs(page: number = 1, limit: number = 20) {
    const [jobs, total] = await this.jobRepository.findAndCount({
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['embyServer'],
    });

    return {
      jobs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getImportJobDetails(jobId: number) {
    const job = await this.jobRepository.findOne({
      where: { id: jobId },
      relations: ['embyServer'],
    });

    if (!job) {
      throw new Error('导入任务不存在');
    }

    const details = await this.detailRepository.find({
      where: { job_id: jobId },
      order: { processed_at: 'DESC' },
      relations: ['localUser'],
    });

    return {
      job,
      details,
    };
  }

  async cancelImportJob(jobId: number) {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      throw new Error('导入任务不存在');
    }

    if (job.status === 'running') {
      job.status = 'cancelled';
      job.completed_at = new Date();
      await this.jobRepository.save(job);
    }

    return job;
  }
}
