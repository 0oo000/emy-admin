import { IsString, IsEnum, IsBoolean, IsOptional, IsInt, IsObject } from 'class-validator';

export enum CustomerServiceType {
  TELEGRAM = 'telegram',
  WECHAT = 'wechat',
  QQ = 'qq',
  EMAIL = 'email',
  PHONE = 'phone',
  CUSTOM_LINK = 'custom_link',
  LIVE_CHAT = 'live_chat'
}

export class CreateCustomerServiceDto {
  @IsString()
  name: string;

  @IsEnum(CustomerServiceType)
  type: CustomerServiceType;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsString()
  label: string;

  @IsString()
  value: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean;

  @IsInt()
  @IsOptional()
  display_order?: number;

  @IsObject()
  @IsOptional()
  config_data?: any;
}

export class UpdateCustomerServiceDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(CustomerServiceType)
  @IsOptional()
  type?: CustomerServiceType;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsString()
  @IsOptional()
  label?: string;

  @IsString()
  @IsOptional()
  value?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean;

  @IsInt()
  @IsOptional()
  display_order?: number;

  @IsObject()
  @IsOptional()
  config_data?: any;
}

export class CustomerServiceResponseDto {
  id: number;
  name: string;
  type: CustomerServiceType;
  icon: string;
  label: string;
  value: string;
  description?: string;
  is_enabled: boolean;
  display_order: number;
  config_data?: any;
  is_online?: boolean;
  status_message?: string;
  created_at: Date;
  updated_at: Date;
}

