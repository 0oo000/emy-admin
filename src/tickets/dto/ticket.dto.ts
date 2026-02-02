import { IsString, IsOptional, IsEnum, IsInt, IsArray, IsBoolean, IsDateString, MaxLength, MinLength } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  subject: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent'])
  priority?: string;

  @IsOptional()
  @IsEnum(['technical', 'billing', 'account', 'general', 'complaint'])
  category?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  custom_fields?: any;
}

export class UpdateTicketDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['open', 'in_progress', 'waiting_user', 'waiting_admin', 'resolved', 'closed'])
  status?: string;

  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent'])
  priority?: string;

  @IsOptional()
  @IsEnum(['technical', 'billing', 'account', 'general', 'complaint'])
  category?: string;

  @IsOptional()
  @IsInt()
  assigned_to?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  internal_notes?: string;

  @IsOptional()
  @IsBoolean()
  is_escalated?: boolean;

  @IsOptional()
  custom_fields?: any;
}

export class CreateTicketMessageDto {
  @IsInt()
  ticket_id: number;

  @IsString()
  @MinLength(1)
  message: string;

  @IsOptional()
  @IsEnum(['user', 'admin', 'system', 'telegram'])
  sender_type?: string;

  @IsOptional()
  @IsBoolean()
  is_internal?: boolean;

  @IsOptional()
  metadata?: any;
}

export class TicketFilterDto {
  @IsOptional()
  @IsEnum(['open', 'in_progress', 'waiting_user', 'waiting_admin', 'resolved', 'closed'])
  status?: string;

  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent'])
  priority?: string;

  @IsOptional()
  @IsEnum(['technical', 'billing', 'account', 'general', 'complaint'])
  category?: string;

  @IsOptional()
  @IsInt()
  assigned_to?: number;

  @IsOptional()
  @IsInt()
  user_id?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString()
  created_from?: string;

  @IsOptional()
  @IsDateString()
  created_to?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  is_escalated?: boolean;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}

export class TicketSatisfactionDto {
  @IsInt()
  ticket_id: number;

  @IsInt()
  @IsEnum([1, 2, 3, 4, 5])
  rating: number;

  @IsOptional()
  @IsString()
  feedback?: string;
}

export class CreateTicketTemplateDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(200)
  subject: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(['technical', 'billing', 'account', 'general', 'complaint'])
  category?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateTicketTemplateDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsEnum(['technical', 'billing', 'account', 'general', 'complaint'])
  category?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class CreateTicketAutomationDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  conditions: any;

  actions: any;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateTicketAutomationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  conditions?: any;

  @IsOptional()
  actions?: any;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class BulkTicketActionDto {
  @IsArray()
  @IsInt({ each: true })
  ticket_ids: number[];

  @IsEnum(['assign', 'status_change', 'priority_change', 'add_tags', 'remove_tags', 'close'])
  action: string;

  @IsOptional()
  value?: any;
}
