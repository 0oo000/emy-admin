import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum BalanceAdjustmentType {
  INCREASE = 'increase',
  DECREASE = 'decrease',
}

export enum BalanceAdjustmentReason {
  ADMIN_ADJUSTMENT = 'admin_adjustment',
  REFUND = 'refund',
  COMPENSATION = 'compensation',
  PENALTY = 'penalty',
  SYSTEM_CORRECTION = 'system_correction',
  OTHER = 'other',
}

export enum BalanceAdjustmentReferenceType {
  ORDER = 'order',
  TICKET = 'ticket',
  MANUAL = 'manual',
  SYSTEM = 'system',
}

export enum BalanceAdjustmentApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('balance_adjustments')
export class BalanceAdjustment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column({
    type: 'enum',
    enum: BalanceAdjustmentType,
  })
  type: BalanceAdjustmentType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  before_balance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  after_balance: number;

  @Column({
    type: 'enum',
    enum: BalanceAdjustmentReason,
  })
  reason: BalanceAdjustmentReason;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: BalanceAdjustmentReferenceType,
    nullable: true,
  })
  reference_type: BalanceAdjustmentReferenceType;

  @Column({ nullable: true })
  reference_id: number;

  @Column()
  operator_id: number;

  @Column({
    type: 'enum',
    enum: BalanceAdjustmentApprovalStatus,
    default: BalanceAdjustmentApprovalStatus.PENDING,
  })
  approval_status: BalanceAdjustmentApprovalStatus;

  @Column({ nullable: true })
  approved_by: number;

  @Column({ type: 'timestamp', nullable: true })
  approved_at: Date;

  @Column({ type: 'text', nullable: true })
  approval_note: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'operator_id' })
  operator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approved_by' })
  approver: User;

  // 计算属性
  get is_pending(): boolean {
    return this.approval_status === BalanceAdjustmentApprovalStatus.PENDING;
  }

  get is_approved(): boolean {
    return this.approval_status === BalanceAdjustmentApprovalStatus.APPROVED;
  }

  get is_rejected(): boolean {
    return this.approval_status === BalanceAdjustmentApprovalStatus.REJECTED;
  }

  get adjustment_display(): string {
    const sign = this.type === BalanceAdjustmentType.INCREASE ? '+' : '-';
    return `${sign}¥${this.amount}`;
  }

  get reason_display(): string {
    const reasonMap = {
      [BalanceAdjustmentReason.ADMIN_ADJUSTMENT]: '管理员调整',
      [BalanceAdjustmentReason.REFUND]: '退款',
      [BalanceAdjustmentReason.COMPENSATION]: '补偿',
      [BalanceAdjustmentReason.PENALTY]: '扣款',
      [BalanceAdjustmentReason.SYSTEM_CORRECTION]: '系统纠正',
      [BalanceAdjustmentReason.OTHER]: '其他',
    };
    return reasonMap[this.reason] || this.reason;
  }

  get status_display(): string {
    const statusMap = {
      [BalanceAdjustmentApprovalStatus.PENDING]: '待审批',
      [BalanceAdjustmentApprovalStatus.APPROVED]: '已批准',
      [BalanceAdjustmentApprovalStatus.REJECTED]: '已拒绝',
    };
    return statusMap[this.approval_status] || this.approval_status;
  }

  get requires_approval(): boolean {
    // 根据金额大小判断是否需要审批
    return this.amount >= 1000; // 1000元以上需要审批
  }
}
