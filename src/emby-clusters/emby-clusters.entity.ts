import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { EmbyAccount } from '../emby-accounts/emby-accounts.entity';

@Entity('emby_clusters')
export class EmbyCluster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 255 })
  url: string;

  @Column({ length: 100 })
  api_key: string;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  })
  status: string;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'int', default: 100 })
  max_users: number;

  @Column({ type: 'int', default: 0 })
  current_users: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  cpu_usage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  memory_usage: number;

  @Column({ type: 'bigint', default: 0 })
  bandwidth_usage: number;

  @Column({ type: 'int', default: 0 })
  active_streams: number;

  @Column({
    type: 'enum',
    enum: ['round_robin', 'least_users', 'least_load', 'priority'],
    default: 'round_robin'
  })
  load_balance_strategy: string;

  @Column({ type: 'json', nullable: true })
  server_info: any;

  @Column({ type: 'timestamp', nullable: true })
  last_health_check: Date;

  @Column({ type: 'boolean', default: true })
  auto_sync: boolean;

  @Column({ length: 50, nullable: true })
  region: string;

  @Column({ length: 100, nullable: true })
  version: string;

  @Column({ type: 'boolean', default: true })
  is_online: boolean;

  @Column({ type: 'int', default: 0 })
  response_time: number;

  @OneToMany(() => EmbyAccount, embyAccount => embyAccount.cluster)
  emby_accounts: EmbyAccount[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
