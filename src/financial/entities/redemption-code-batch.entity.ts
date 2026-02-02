import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RedemptionCodeType } from './redemption-code.entity';

@Entity('redemption_code_batches')
export class RedemptionCodeBatch {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  batch_id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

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

  @Column()
  total_count: number;

  @Column({ default: 0 })
  used_count: number;

  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date;

  @Column()
  created_by: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  // 计算属性
  get remaining_count(): number {
    return Math.max(0, this.total_count - this.used_count);
  }

  get usage_percentage(): number {
    if (this.total_count === 0) return 0;
    return (this.used_count / this.total_count) * 100;
  }

  get is_expired(): boolean {
    if (!this.expires_at) return false;
    return new Date() > this.expires_at;
  }

  get is_fully_used(): boolean {
    return this.used_count >= this.total_count;
  }

  get status(): string {
    if (this.is_expired) return 'expired';
    if (this.is_fully_used) return 'completed';
    if (this.used_count > 0) return 'in_progress';
    return 'unused';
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
}
