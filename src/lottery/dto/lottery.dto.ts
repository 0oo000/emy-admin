import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, IsEnum, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum LotteryType {
  INSTANT = 'instant',
  SCHEDULED = 'scheduled',
  PERIODIC = 'periodic'
}

export enum LotteryStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum PrizeType {
  EMBY_ACCOUNT = 'emby_account',
  BALANCE = 'balance',
  SUBSCRIPTION = 'subscription',
  PHYSICAL = 'physical',
  COUPON = 'coupon'
}

export enum ParticipationMethod {
  FREE = 'free',
  PAID = 'paid',
  POINTS = 'points',
  INVITATION = 'invitation'
}

export class CreateLotteryDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(LotteryType)
  type: LotteryType;

  @IsEnum(ParticipationMethod)
  participation_method: ParticipationMethod;

  @IsNumber()
  @Min(0)
  participation_cost: number;

  @IsNumber()
  @Min(1)
  max_participants: number;

  @IsDateString()
  @IsOptional()
  start_time?: string;

  @IsDateString()
  @IsOptional()
  end_time?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  duration_minutes?: number;

  @IsBoolean()
  @IsOptional()
  auto_draw?: boolean;

  @IsBoolean()
  @IsOptional()
  allow_multiple_entries?: boolean;

  @IsNumber()
  @Min(1)
  @IsOptional()
  max_entries_per_user?: number;

  @IsArray()
  @IsOptional()
  eligible_user_levels?: string[];

  @IsString()
  @IsOptional()
  rules?: string;

  @IsString()
  @IsOptional()
  telegram_channel?: string;

  @IsBoolean()
  @IsOptional()
  require_telegram_join?: boolean;

  @IsArray()
  prizes: CreatePrizeDto[];
}

export class CreatePrizeDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsEnum(PrizeType)
  type: PrizeType;

  @IsString()
  @IsOptional()
  value?: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  probability: number;

  @IsString()
  @IsOptional()
  image_url?: string;

  @IsBoolean()
  @IsOptional()
  is_grand_prize?: boolean;

  @IsNumber()
  @IsOptional()
  display_order?: number;
}

export class UpdateLotteryDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(LotteryStatus)
  @IsOptional()
  status?: LotteryStatus;

  @IsNumber()
  @Min(0)
  @IsOptional()
  participation_cost?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  max_participants?: number;

  @IsDateString()
  @IsOptional()
  start_time?: string;

  @IsDateString()
  @IsOptional()
  end_time?: string;

  @IsBoolean()
  @IsOptional()
  auto_draw?: boolean;

  @IsString()
  @IsOptional()
  rules?: string;
}

export class ParticipateDto {
  @IsNumber()
  lottery_id: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  entries?: number;

  @IsString()
  @IsOptional()
  telegram_username?: string;

  @IsString()
  @IsOptional()
  referral_code?: string;
}

export class DrawLotteryDto {
  @IsNumber()
  lottery_id: number;

  @IsString()
  @IsOptional()
  commit_hash?: string;

  @IsString()
  @IsOptional()
  reveal_secret?: string;

  @IsBoolean()
  @IsOptional()
  force_draw?: boolean;
}

export class LotteryFilterDto {
  @IsEnum(LotteryStatus)
  @IsOptional()
  status?: LotteryStatus;

  @IsEnum(LotteryType)
  @IsOptional()
  type?: LotteryType;

  @IsEnum(ParticipationMethod)
  @IsOptional()
  participation_method?: ParticipationMethod;

  @IsString()
  @IsOptional()
  search?: string;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number;
}

export class ParticipantFilterDto {
  @IsNumber()
  lottery_id: number;

  @IsString()
  @IsOptional()
  search?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number;
}

export class WinnerFilterDto {
  @IsNumber()
  @IsOptional()
  lottery_id?: number;

  @IsNumber()
  @IsOptional()
  user_id?: number;

  @IsEnum(PrizeType)
  @IsOptional()
  prize_type?: PrizeType;

  @IsBoolean()
  @IsOptional()
  is_claimed?: boolean;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number;
}

export class ClaimPrizeDto {
  @IsNumber()
  winner_id: number;

  @IsString()
  @IsOptional()
  delivery_address?: string;

  @IsString()
  @IsOptional()
  contact_info?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class LotteryStatisticsDto {
  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsEnum(LotteryType)
  @IsOptional()
  type?: LotteryType;
}

export class TelegramLotteryDto {
  @IsString()
  chat_id: string;

  @IsString()
  user_id: string;

  @IsString()
  username: string;

  @IsNumber()
  lottery_id: number;

  @IsString()
  @IsOptional()
  referral_code?: string;
}
