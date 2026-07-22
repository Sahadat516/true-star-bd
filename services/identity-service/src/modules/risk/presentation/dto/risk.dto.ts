import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class EvaluateRiskDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  userId?: string;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  context: Record<string, any>;
}

export class UpdateRiskPolicyDto {
  @ApiProperty()
  @IsObject()
  @IsOptional()
  condition?: Record<string, any>;

  @ApiProperty()
  @IsString()
  @IsOptional()
  action?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  priority?: number;
}
