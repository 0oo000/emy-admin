import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/users.entity';

@Entity('agent_withdrawals')
export class AgentWithdrawal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  agent_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: ['pending', 'approved', 'rejected', 'completed', 'failed'],
    default: 'pending'
  })
  status: string;

  @Column({ length: 50, nullable: true })
  withdrawal_method: string;

  @Column({ type: 'text', nullable: true })
  account_info: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  admin_notes: string;

  @Column({ length: 100, nullable: true })
  transaction_id: string;

  @Column({ type: 'datetime', nullable: true })
  approved_at: Date;

  @Column({ nullable: true })
  approved_by: number;

  @Column({ type: 'datetime', nullable: true })
  completed_at: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  fee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  actual_amount: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by' })
  approver: User;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('agent_settlements')
export class AgentSettlement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  agent_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  commission_amount: number;

  @Column({ type: 'date' })
  settlement_date: Date;

  @Column({ type: 'date' })
  period_start: Date;

  @Column({ type: 'date' })
  period_end: Date;

  @Column({
    type: 'enum',
    enum: ['pending', 'settled', 'cancelled'],
    default: 'pending'
  })
  status: string;

  @Column({ type: 'text', nullable: true })
  settlement_reason: string;

  @Column({ nullable: true })
  settled_by: number;

  @Column({ type: 'datetime', nullable: true })
  settled_at: Date;

  @Column({ type: 'json', nullable: true })
  settlement_details: any;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'settled_by' })
  settler: User;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
