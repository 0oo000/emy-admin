import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FinancialConfig, FinancialConfigCategory } from '../entities/financial-config.entity';

export interface CreateFinancialConfigDto {
  config_key: string;
  config_value: any;
  description?: string;
  category: FinancialConfigCategory;
  created_by: number;
}

export interface UpdateFinancialConfigDto {
  config_value?: any;
  description?: string;
  is_active?: boolean;
  updated_by: number;
}

@Injectable()
export class FinancialConfigService {
  constructor(
    @InjectRepository(FinancialConfig)
    private configRepository: Repository<FinancialConfig>,
  ) {}

  async create(createDto: CreateFinancialConfigDto): Promise<FinancialConfig> {
    // 检查配置键是否已存在
    const existingConfig = await this.configRepository.findOne({
      where: { config_key: createDto.config_key }
    });

    if (existingConfig) {
      throw new BadRequestException('配置键已存在');
    }

    const config = this.configRepository.create(createDto);
    return this.configRepository.save(config);
  }

  async findAll(category?: FinancialConfigCategory): Promise<FinancialConfig[]> {
    const where = category ? { category } : {};
    return this.configRepository.find({
      where,
      relations: ['creator', 'updater'],
      order: { category: 'ASC', config_key: 'ASC' }
    });
  }

  async findByKey(config_key: string): Promise<FinancialConfig> {
    const config = await this.configRepository.findOne({
      where: { config_key },
      relations: ['creator', 'updater']
    });

    if (!config) {
      throw new NotFoundException('配置不存在');
    }

    return config;
  }

  async findByCategory(category: FinancialConfigCategory): Promise<FinancialConfig[]> {
    return this.configRepository.find({
      where: { category, is_active: true },
      relations: ['creator', 'updater'],
      order: { config_key: 'ASC' }
    });
  }

  async update(config_key: string, updateDto: UpdateFinancialConfigDto): Promise<FinancialConfig> {
    const config = await this.findByKey(config_key);

    Object.assign(config, updateDto);
    return this.configRepository.save(config);
  }

  async delete(config_key: string): Promise<void> {
    const config = await this.findByKey(config_key);
    await this.configRepository.remove(config);
  }

  async getValue<T = any>(config_key: string, defaultValue?: T): Promise<T> {
    try {
      const config = await this.findByKey(config_key);
      return config.is_active ? config.config_value : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }

  async getValueByPath<T = any>(config_key: string, path: string, defaultValue?: T): Promise<T> {
    try {
      const config = await this.findByKey(config_key);
      if (!config.is_active) return defaultValue;
      
      return config.getValueByPath(path) ?? defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }

  async setValue(config_key: string, value: any, updated_by: number): Promise<FinancialConfig> {
    return this.update(config_key, { config_value: value, updated_by });
  }

  async setValueByPath(config_key: string, path: string, value: any, updated_by: number): Promise<FinancialConfig> {
    const config = await this.findByKey(config_key);
    config.setValueByPath(path, value);
    
    return this.update(config_key, { config_value: config.config_value, updated_by });
  }

  // 预定义的配置获取方法
  async getDiscountCodeSettings(): Promise<any> {
    const length = await this.getValue('discount_code_length', { min: 6, max: 20 });
    const format = await this.getValue('discount_code_format', { 
      allow_letters: true, 
      allow_numbers: true, 
      allow_special: false 
    });
    
    return { length, format };
  }

  async getRedemptionCodeSettings(): Promise<any> {
    const length = await this.getValue('redemption_code_length', { min: 8, max: 16 });
    const format = await this.getValue('redemption_code_format', { 
      prefix: 'RC', 
      allow_letters: true, 
      allow_numbers: true 
    });
    
    return { length, format };
  }

  async getBalanceAdjustmentLimits(): Promise<any> {
    return this.getValue('balance_adjustment_limits', { 
      max_amount: 10000, 
      require_approval_above: 1000 
    });
  }

  async getSecuritySettings(): Promise<any> {
    return this.getValue('security_settings', { 
      require_2fa_for_large_adjustments: true, 
      log_all_operations: true 
    });
  }

  async getNotificationSettings(): Promise<any> {
    return this.getValue('notification_settings', { 
      notify_on_discount_use: true, 
      notify_on_large_adjustment: true 
    });
  }

  // 批量更新配置
  async updateMultiple(updates: Array<{
    config_key: string;
    config_value: any;
  }>, updated_by: number): Promise<FinancialConfig[]> {
    const results: FinancialConfig[] = [];
    
    for (const update of updates) {
      const config = await this.update(update.config_key, {
        config_value: update.config_value,
        updated_by
      });
      results.push(config);
    }
    
    return results;
  }

  // 重置配置为默认值
  async resetToDefault(config_key: string, updated_by: number): Promise<FinancialConfig> {
    const defaultConfigs = {
      'discount_code_length': { min: 6, max: 20 },
      'discount_code_format': { allow_letters: true, allow_numbers: true, allow_special: false },
      'redemption_code_length': { min: 8, max: 16 },
      'redemption_code_format': { prefix: 'RC', allow_letters: true, allow_numbers: true },
      'balance_adjustment_limits': { max_amount: 10000, require_approval_above: 1000 },
      'security_settings': { require_2fa_for_large_adjustments: true, log_all_operations: true },
      'notification_settings': { notify_on_discount_use: true, notify_on_large_adjustment: true },
    };

    const defaultValue = defaultConfigs[config_key];
    if (!defaultValue) {
      throw new BadRequestException('没有找到该配置的默认值');
    }

    return this.update(config_key, { config_value: defaultValue, updated_by });
  }

  // 验证配置值
  async validateConfig(config_key: string, config_value: any): Promise<{
    valid: boolean;
    message?: string;
  }> {
    switch (config_key) {
      case 'discount_code_length':
        if (!config_value.min || !config_value.max || config_value.min >= config_value.max) {
          return { valid: false, message: '长度配置无效：最小值必须小于最大值' };
        }
        break;
        
      case 'redemption_code_length':
        if (!config_value.min || !config_value.max || config_value.min >= config_value.max) {
          return { valid: false, message: '长度配置无效：最小值必须小于最大值' };
        }
        break;
        
      case 'balance_adjustment_limits':
        if (!config_value.max_amount || config_value.max_amount <= 0) {
          return { valid: false, message: '最大调整金额必须大于0' };
        }
        if (config_value.require_approval_above && config_value.require_approval_above > config_value.max_amount) {
          return { valid: false, message: '审批阈值不能超过最大调整金额' };
        }
        break;
    }

    return { valid: true };
  }

  // 获取配置历史
  async getConfigHistory(config_key: string): Promise<any[]> {
    // 这里可以实现配置变更历史记录
    // 暂时返回空数组
    return [];
  }

  // 导出配置
  async exportConfigs(category?: FinancialConfigCategory): Promise<any> {
    const configs = await this.findAll(category);
    
    return configs.reduce((acc, config) => {
      acc[config.config_key] = {
        value: config.config_value,
        description: config.description,
        category: config.category,
        is_active: config.is_active,
        updated_at: config.updated_at,
      };
      return acc;
    }, {});
  }

  // 导入配置
  async importConfigs(configData: any, imported_by: number): Promise<FinancialConfig[]> {
    const results: FinancialConfig[] = [];
    
    for (const [config_key, data] of Object.entries(configData)) {
      try {
        const existingConfig = await this.configRepository.findOne({
          where: { config_key }
        });
        
        if (existingConfig) {
          const updated = await this.update(config_key, {
            config_value: (data as any).value,
            description: (data as any).description,
            is_active: (data as any).is_active,
            updated_by: imported_by,
          });
          results.push(updated);
        } else {
          const created = await this.create({
            config_key,
            config_value: (data as any).value,
            description: (data as any).description,
            category: (data as any).category,
            created_by: imported_by,
          });
          results.push(created);
        }
      } catch (error) {
        console.error(`导入配置 ${config_key} 失败:`, error);
      }
    }
    
    return results;
  }
}
