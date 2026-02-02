import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum FinancialAuditOperationType {
  BALANCE_ADJUSTMENT = 'balance_adjustment',
  DISCOUNT_CODE_CREATE = 'discount_code_create',
  DISCOUNT_CODE_USE = 'discount_code_use',
  REDEMPTION_CODE_CREATE = 'redemption_code_create',
  REDEMPTION_CODE_USE = 'redemption_code_use',
  REFUND = 'refund',
  PAYMENT = 'payment',
}

@Entity('financial_audit_logs')
export class FinancialAuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: FinancialAuditOperationType,
  })
  operation_type: FinancialAuditOperationType;

  @Column({ length: 50 })
  entity_type: string;

  @Column()
  entity_id: number;

  @Column({ nullable: true })
  user_id: number;

  @Column()
  operator_id: number;

  @Column({ type: 'json', nullable: true })
  before_data: any;

  @Column({ type: 'json', nullable: true })
  after_data: any;

  @Column({ type: 'json', nullable: true })
  changes: any;

  @Column({ length: 45, nullable: true })
  ip_address: string;

  @Column({ type: 'text', nullable: true })
  user_agent: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'operator_id' })
  operator: User;

  // 计算属性
  get operation_display(): string {
    const operationMap = {
      [FinancialAuditOperationType.BALANCE_ADJUSTMENT]: '余额调整',
      [FinancialAuditOperationType.DISCOUNT_CODE_CREATE]: '创建优惠码',
      [FinancialAuditOperationType.DISCOUNT_CODE_USE]: '使用优惠码',
      [FinancialAuditOperationType.REDEMPTION_CODE_CREATE]: '创建兑换码',
      [FinancialAuditOperationType.REDEMPTION_CODE_USE]: '使用兑换码',
      [FinancialAuditOperationType.REFUND]: '退款',
      [FinancialAuditOperationType.PAYMENT]: '支付',
    };
    return operationMap[this.operation_type] || this.operation_type;
  }

  get has_changes(): boolean {
    return this.changes && Object.keys(this.changes).length > 0;
  }

  get formatted_changes(): string {
    if (!this.has_changes) return '无变更';
    
    const changes = [];
    for (const [key, value] of Object.entries(this.changes)) {
      if (typeof value === 'object' && value !== null && 'from' in value && 'to' in value) {
        changes.push(`${key}: ${value.from} → ${value.to}`);
      } else {
        changes.push(`${key}: ${value}`);
      }
    }
    return changes.join(', ');
  }

  get risk_level(): 'low' | 'medium' | 'high' {
    // 根据操作类型和金额判断风险等级
    if (this.operation_type === FinancialAuditOperationType.BALANCE_ADJUSTMENT) {
      const amount = this.after_data?.amount || 0;
      if (amount >= 10000) return 'high';
      if (amount >= 1000) return 'medium';
    }
    
    if ([
      FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
      FinancialAuditOperationType.REDEMPTION_CODE_CREATE
    ].includes(this.operation_type)) {
      return 'medium';
    }
    
    return 'low';
  }
}
