import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 20, unique: true })
  ticket_number: string;

  @Column()
  user_id: number;

  @Column({ length: 200 })
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ['open', 'in_progress', 'waiting_user', 'waiting_admin', 'resolved', 'closed'],
    default: 'open'
  })
  status: string;

  @Column({
    type: 'enum',
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  })
  priority: string;

  @Column({
    type: 'enum',
    enum: ['technical', 'billing', 'account', 'general', 'complaint'],
    default: 'general'
  })
  category: string;

  @Column({ nullable: true })
  assigned_to: number;

  @Column({ type: 'datetime', nullable: true })
  first_response_at: Date;

  @Column({ type: 'datetime', nullable: true })
  resolved_at: Date;

  @Column({ type: 'datetime', nullable: true })
  closed_at: Date;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  internal_notes: string;

  @Column({ type: 'int', default: 0 })
  satisfaction_rating: number;

  @Column({ type: 'text', nullable: true })
  satisfaction_feedback: string;

  @Column({ type: 'boolean', default: false })
  is_escalated: boolean;

  @Column({ type: 'datetime', nullable: true })
  escalated_at: Date;

  @Column({ type: 'json', nullable: true })
  custom_fields: any;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @OneToMany(() => TicketMessage, ticket => ticket.ticket)
  messages: TicketMessage[];

  @OneToMany(() => TicketAttachment, ticket => ticket.ticket)
  attachments: TicketAttachment[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('ticket_messages')
export class TicketMessage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ticket_id: number;

  @Column({ nullable: true })
  user_id: number;

  @Column({ type: 'text' })
  message: string;

  @Column({
    type: 'enum',
    enum: ['user', 'admin', 'system', 'telegram'],
    default: 'user'
  })
  sender_type: string;

  @Column({ type: 'boolean', default: false })
  is_internal: boolean;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'datetime', nullable: true })
  read_at: Date;

  @ManyToOne(() => Ticket, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ticket_id' })
  ticket: Ticket;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => TicketAttachment, message => message.message)
  attachments: TicketAttachment[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('ticket_attachments')
export class TicketAttachment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  ticket_id: number;

  @Column({ nullable: true })
  message_id: number;

  @Column({ length: 255 })
  filename: string;

  @Column({ length: 255 })
  original_name: string;

  @Column({ length: 100 })
  mime_type: string;

  @Column({ type: 'int' })
  file_size: number;

  @Column({ length: 500 })
  file_path: string;

  @Column({ nullable: true })
  uploaded_by: number;

  @ManyToOne(() => Ticket, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ticket_id' })
  ticket: Ticket;

  @ManyToOne(() => TicketMessage, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'message_id' })
  message: TicketMessage;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @CreateDateColumn()
  created_at: Date;
}

@Entity('ticket_templates')
export class TicketTemplate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 200 })
  subject: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'enum',
    enum: ['technical', 'billing', 'account', 'general', 'complaint'],
    default: 'general'
  })
  category: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'int', default: 0 })
  usage_count: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

@Entity('ticket_automations')
export class TicketAutomation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json' })
  conditions: any;

  @Column({ type: 'json' })
  actions: any;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'int', default: 0 })
  execution_count: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
