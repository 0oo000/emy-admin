import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DiscountCode } from './discount-code.entity';

@Entity('discount_code_usage')
export class DiscountCodeUsage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  discount_code_id: number;

  @Column()
  user_id: number;

  @Column({ nullable: true })
  order_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  original_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  discount_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  final_amount: number;

  @CreateDateColumn()
  used_at: Date;

  @ManyToOne(() => DiscountCode, discountCode => discountCode.usages)
  @JoinColumn({ name: 'discount_code_id' })
  discount_code: DiscountCode;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  // 计算属性
  get discount_percentage(): number {
    if (this.original_amount === 0) return 0;
    return (this.discount_amount / this.original_amount) * 100;
  }

  get savings(): number {
    return this.discount_amount;
  }
}
