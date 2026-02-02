import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/users.entity';
import { Plan } from '../plans/plans.entity';
import { EmbyCluster } from '../emby-clusters/emby-clusters.entity';

@Entity('emby_accounts')
export class EmbyAccount {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  username: string;

  @Column({ length: 100, nullable: true })
  display_name: string;

  @Column({ length: 100, nullable: true })
  emby_user_id: string;

  @Column()
  owner_user_id: number;

  @Column({ nullable: true })
  plan_id: number;

  @Column({ nullable: true })
  cluster_id: number;

  @Column({
    type: 'enum',
    enum: ['active', 'expired', 'suspended', 'deleted'],
    default: 'active'
  })
  status: string;

  @Column({ type: 'datetime', nullable: true })
  expires_at: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  emby_config: any;

  @Column({ type: 'datetime', nullable: true })
  last_login: Date;

  @Column({ type: 'int', default: 0 })
  login_count: number;

  @Column({ type: 'boolean', default: true })
  is_enabled: boolean;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_user_id' })
  owner: User;

  @ManyToOne(() => Plan, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'plan_id' })
  plan: Plan;

  @ManyToOne(() => EmbyCluster, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'cluster_id' })
  cluster: EmbyCluster;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
