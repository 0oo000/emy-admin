import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, IsEnum, IsDateString, IsUrl, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum AdType {
  BANNER = 'banner',
  POPUP = 'popup',
  SIDEBAR = 'sidebar',
  INLINE = 'inline',
  VIDEO = 'video',
  NATIVE = 'native'
}

export enum AdStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  EXPIRED = 'expired',
  REJECTED = 'rejected'
}

export enum AdPosition {
  HEADER = 'header',
  FOOTER = 'footer',
  SIDEBAR_LEFT = 'sidebar_left',
  SIDEBAR_RIGHT = 'sidebar_right',
  CONTENT_TOP = 'content_top',
  CONTENT_BOTTOM = 'content_bottom',
  CONTENT_MIDDLE = 'content_middle',
  POPUP_CENTER = 'popup_center',
  FLOATING = 'floating'
}

export enum TargetType {
  ALL_USERS = 'all_users',
  REGISTERED_USERS = 'registered_users',
  VIP_USERS = 'vip_users',
  NEW_USERS = 'new_users',
  CUSTOM = 'custom'
}

export class CreateAdvertisementDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(AdType)
  type: AdType;

  @IsEnum(AdPosition)
  position: AdPosition;

  @IsString()
  @IsOptional()
  content?: string;

  @IsUrl()
  @IsOptional()
  image_url?: string;

  @IsUrl()
  @IsOptional()
  video_url?: string;

  @IsUrl()
  @IsOptional()
  target_url?: string;

  @IsNumber()
  @Min(1)
  @Max(1920)
  @IsOptional()
  width?: number;

  @IsNumber()
  @Min(1)
  @Max(1080)
  @IsOptional()
  height?: number;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  priority?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  weight?: number;

  @IsEnum(TargetType)
  @IsOptional()
  target_type?: TargetType;

  @IsArray()
  @IsOptional()
  target_user_levels?: string[];

  @IsArray()
  @IsOptional()
  target_pages?: string[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  max_impressions?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  max_clicks?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  daily_budget?: number;

  @IsBoolean()
  @IsOptional()
  is_responsive?: boolean;

  @IsBoolean()
  @IsOptional()
  show_close_button?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  auto_close_seconds?: number;

  @IsString()
  @IsOptional()
  custom_css?: string;

  @IsString()
  @IsOptional()
  custom_js?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class UpdateAdvertisementDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(AdStatus)
  @IsOptional()
  status?: AdStatus;

  @IsEnum(AdPosition)
  @IsOptional()
  position?: AdPosition;

  @IsString()
  @IsOptional()
  content?: string;

  @IsUrl()
  @IsOptional()
  image_url?: string;

  @IsUrl()
  @IsOptional()
  video_url?: string;

  @IsUrl()
  @IsOptional()
  target_url?: string;

  @IsNumber()
  @Min(1)
  @Max(1920)
  @IsOptional()
  width?: number;

  @IsNumber()
  @Min(1)
  @Max(1080)
  @IsOptional()
  height?: number;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  priority?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  weight?: number;

  @IsEnum(TargetType)
  @IsOptional()
  target_type?: TargetType;

  @IsArray()
  @IsOptional()
  target_user_levels?: string[];

  @IsArray()
  @IsOptional()
  target_pages?: string[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  max_impressions?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  max_clicks?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  daily_budget?: number;

  @IsBoolean()
  @IsOptional()
  is_responsive?: boolean;

  @IsBoolean()
  @IsOptional()
  show_close_button?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  auto_close_seconds?: number;

  @IsString()
  @IsOptional()
  custom_css?: string;

  @IsString()
  @IsOptional()
  custom_js?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class AdFilterDto {
  @IsEnum(AdStatus)
  @IsOptional()
  status?: AdStatus;

  @IsEnum(AdType)
  @IsOptional()
  type?: AdType;

  @IsEnum(AdPosition)
  @IsOptional()
  position?: AdPosition;

  @IsEnum(TargetType)
  @IsOptional()
  target_type?: TargetType;

  @IsString()
  @IsOptional()
  search?: string;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];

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

export class AdImpressionDto {
  @IsNumber()
  ad_id: number;

  @IsString()
  @IsOptional()
  user_id?: string;

  @IsString()
  page_url: string;

  @IsString()
  @IsOptional()
  referrer?: string;

  @IsString()
  @IsOptional()
  user_agent?: string;

  @IsString()
  @IsOptional()
  ip_address?: string;

  @IsString()
  @IsOptional()
  session_id?: string;
}

export class AdClickDto {
  @IsNumber()
  ad_id: number;

  @IsNumber()
  @IsOptional()
  impression_id?: number;

  @IsString()
  @IsOptional()
  user_id?: string;

  @IsString()
  page_url: string;

  @IsString()
  @IsOptional()
  referrer?: string;

  @IsString()
  @IsOptional()
  user_agent?: string;

  @IsString()
  @IsOptional()
  ip_address?: string;

  @IsString()
  @IsOptional()
  session_id?: string;
}

export class AdStatisticsDto {
  @IsNumber()
  @IsOptional()
  ad_id?: number;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsEnum(AdType)
  @IsOptional()
  type?: AdType;

  @IsEnum(AdPosition)
  @IsOptional()
  position?: AdPosition;

  @IsString()
  @IsOptional()
  group_by?: 'day' | 'week' | 'month' | 'hour';
}

export class AdPlacementDto {
  @IsEnum(AdPosition)
  position: AdPosition;

  @IsString()
  page_url: string;

  @IsString()
  @IsOptional()
  user_id?: string;

  @IsEnum(TargetType)
  @IsOptional()
  user_type?: TargetType;

  @IsString()
  @IsOptional()
  user_level?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  limit?: number;
}

export class BulkAdActionDto {
  @IsArray()
  ad_ids: number[];

  @IsString()
  action: 'activate' | 'pause' | 'delete' | 'archive';

  @IsString()
  @IsOptional()
  reason?: string;
}
