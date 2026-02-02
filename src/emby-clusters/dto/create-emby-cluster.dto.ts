import { IsString, IsNotEmpty, IsOptional, IsInt, IsEnum, IsBoolean, IsUrl, Min, Max } from 'class-validator';

export class CreateEmbyClusterDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUrl()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsNotEmpty()
  api_key: string;

  @IsEnum(['active', 'inactive', 'maintenance'])
  @IsOptional()
  status?: string;

  @IsInt()
  @Min(0)
  @Max(999)
  @IsOptional()
  priority?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsInt()
  @Min(1)
  @Max(10000)
  @IsOptional()
  max_users?: number;

  @IsEnum(['round_robin', 'least_users', 'least_load', 'priority'])
  @IsOptional()
  load_balance_strategy?: string;

  @IsBoolean()
  @IsOptional()
  auto_sync?: boolean;

  @IsString()
  @IsOptional()
  region?: string;
}

export class UpdateEmbyClusterDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsUrl()
  @IsOptional()
  url?: string;

  @IsString()
  @IsOptional()
  api_key?: string;

  @IsEnum(['active', 'inactive', 'maintenance'])
  @IsOptional()
  status?: string;

  @IsInt()
  @Min(0)
  @Max(999)
  @IsOptional()
  priority?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsInt()
  @Min(1)
  @Max(10000)
  @IsOptional()
  max_users?: number;

  @IsEnum(['round_robin', 'least_users', 'least_load', 'priority'])
  @IsOptional()
  load_balance_strategy?: string;

  @IsBoolean()
  @IsOptional()
  auto_sync?: boolean;

  @IsString()
  @IsOptional()
  region?: string;
}

export class EmbyClusterHealthDto {
  @IsInt()
  @Min(0)
  @Max(100)
  cpu_usage: number;

  @IsInt()
  @Min(0)
  @Max(100)
  memory_usage: number;

  @IsInt()
  @Min(0)
  bandwidth_usage: number;

  @IsInt()
  @Min(0)
  active_streams: number;

  @IsInt()
  @Min(0)
  current_users: number;

  @IsBoolean()
  is_online: boolean;

  @IsInt()
  @Min(0)
  response_time: number;

  @IsOptional()
  server_info?: any;

  @IsString()
  @IsOptional()
  version?: string;
}
