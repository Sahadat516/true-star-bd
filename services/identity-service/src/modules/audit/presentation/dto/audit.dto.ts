import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreateCompliancePolicyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  rules: Record<string, any>;
}

export class UpdateCompliancePolicyDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  rules?: Record<string, any>;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
