import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DiscountCodeUsage } from './discount-code-usage.entity';

export enum DiscountCodeType {
  PERCENTAGE = 'percentage',
  FIXED_AMOUNT = 'fixed_amount',
  FREE_TRIAL = 'free_trial',
}

export enum DiscountCodeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
}

@Entity('discount_codes')
export class DiscountCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: DiscountCodeType,
    default: DiscountCodeType.PERCENTAGE,
  })
  type: DiscountCodeType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  min_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  max_discount: number;

  @Column({ nullable: true })
  usage_limit: number;

  @Column({ default: 0 })
  used_count: number;

  @Column({ default: 1 })
  user_limit: number;

  @Column({ type: 'datetime' })
  start_date: Date;

  @Column({ type: 'datetime' })
  end_date: Date;

  @Column({ type: 'json', nullable: true })
  applicable_plans: number[];

  @Column({ type: 'json', nullable: true })
  applicable_user_levels: string[];

  @Column({
    type: 'enum',
    enum: DiscountCodeStatus,
    default: DiscountCodeStatus.ACTIVE,
  })
  status: DiscountCodeStatus;

  @Column()
  created_by: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @OneToMany(() => DiscountCodeUsage, usage => usage.discount_code)
  usages: DiscountCodeUsage[];

  // 计算属性
  get is_expired(): boolean {
    return new Date() > this.end_date;
  }

  get is_active(): boolean {
    const now = new Date();
    return this.status === DiscountCodeStatus.ACTIVE && 
           now >= this.start_date && 
           now <= this.end_date &&
           (this.usage_limit === null || this.used_count < this.usage_limit);
  }

  get remaining_uses(): number | null {
    if (this.usage_limit === null) return null;
    return Math.max(0, this.usage_limit - this.used_count);
  }
}
