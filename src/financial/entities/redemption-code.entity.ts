import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum RedemptionCodeType {
  BALANCE = 'balance',
  PLAN = 'plan',
  DAYS = 'days',
  CUSTOM = 'custom',
}

export enum RedemptionCodeStatus {
  UNUSED = 'unused',
  USED = 'used',
  EXPIRED = 'expired',
  DISABLED = 'disabled',
}

@Entity('redemption_codes')
export class RedemptionCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 50 })
  batch_id: string;

  @Column({
    type: 'enum',
    enum: RedemptionCodeType,
    default: RedemptionCodeType.BALANCE,
  })
  type: RedemptionCodeType;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  value: number;

  @Column({ nullable: true })
  plan_id: number;

  @Column({ type: 'json', nullable: true })
  custom_config: any;

  @Column({
    type: 'enum',
    enum: RedemptionCodeStatus,
    default: RedemptionCodeStatus.UNUSED,
  })
  status: RedemptionCodeStatus;

  @Column({ nullable: true })
  used_by: number;

  @Column({ type: 'timestamp', nullable: true })
  used_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date;

  @Column()
  created_by: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'used_by' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  // 计算属性
  get is_expired(): boolean {
    if (!this.expires_at) return false;
    return new Date() > this.expires_at;
  }

  get is_available(): boolean {
    return this.status === RedemptionCodeStatus.UNUSED && !this.is_expired;
  }

  get display_value(): string {
    switch (this.type) {
      case RedemptionCodeType.BALANCE:
        return `¥${this.value}`;
      case RedemptionCodeType.DAYS:
        return `${this.value}天`;
      case RedemptionCodeType.PLAN:
        return '套餐';
      case RedemptionCodeType.CUSTOM:
        return '自定义';
      default:
        return '未知';
    }
  }

  get time_until_expiry(): string | null {
    if (!this.expires_at) return null;
    
    const now = new Date();
    const diff = this.expires_at.getTime() - now.getTime();
    
    if (diff <= 0) return '已过期';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}天${hours}小时`;
    return `${hours}小时`;
  }
}
