import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum FinancialConfigCategory {
  DISCOUNT = 'discount',
  REDEMPTION = 'redemption',
  ADJUSTMENT = 'adjustment',
  SECURITY = 'security',
  NOTIFICATION = 'notification',
}

@Entity('financial_configs')
export class FinancialConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 100 })
  config_key: string;

  @Column({ type: 'json' })
  config_value: any;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: FinancialConfigCategory,
  })
  category: FinancialConfigCategory;

  @Column({ default: true })
  is_active: boolean;

  @Column()
  created_by: number;

  @Column({ nullable: true })
  updated_by: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updater: User;

  // 计算属性
  get category_display(): string {
    const categoryMap = {
      [FinancialConfigCategory.DISCOUNT]: '优惠码',
      [FinancialConfigCategory.REDEMPTION]: '兑换码',
      [FinancialConfigCategory.ADJUSTMENT]: '余额调整',
      [FinancialConfigCategory.SECURITY]: '安全设置',
      [FinancialConfigCategory.NOTIFICATION]: '通知设置',
    };
    return categoryMap[this.category] || this.category;
  }

  get formatted_value(): string {
    if (typeof this.config_value === 'object') {
      return JSON.stringify(this.config_value, null, 2);
    }
    return String(this.config_value);
  }

  get is_json_value(): boolean {
    return typeof this.config_value === 'object';
  }

  // 辅助方法
  getValue<T = any>(): T {
    return this.config_value as T;
  }

  getValueByPath(path: string): any {
    const keys = path.split('.');
    let value = this.config_value;
    
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        return undefined;
      }
    }
    
    return value;
  }

  setValue(value: any): void {
    this.config_value = value;
  }

  setValueByPath(path: string, value: any): void {
    const keys = path.split('.');
    let current = this.config_value;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
  }
}
