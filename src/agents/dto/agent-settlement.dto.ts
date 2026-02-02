import { IsOptional, IsEnum, IsDateString, IsArray, IsInt, IsString } from 'class-validator';

export class AgentSettlementDto {
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  agent_ids?: number[];

  @IsOptional()
  @IsDateString()
  start_date?: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;

  @IsOptional()
  @IsEnum(['pending', 'settled', 'all'])
  status?: string;

  @IsOptional()
  @IsString()
  settlement_reason?: string;
}

export class WithdrawalRequestDto {
  @IsInt()
  agent_id: number;

  @IsInt()
  amount: number;

  @IsOptional()
  @IsString()
  withdrawal_method?: string;

  @IsOptional()
  @IsString()
  account_info?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class WithdrawalApprovalDto {
  @IsInt()
  withdrawal_id: number;

  @IsEnum(['approved', 'rejected'])
  action: string;

  @IsOptional()
  @IsString()
  admin_notes?: string;

  @IsOptional()
  @IsString()
  transaction_id?: string;
}

export class AgentReportDto {
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;

  @IsOptional()
  @IsEnum(['level', 'agent', 'region'])
  group_by?: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  agent_ids?: number[];

  @IsOptional()
  @IsEnum(['revenue', 'commission', 'users'])
  sort_by?: string;
}
