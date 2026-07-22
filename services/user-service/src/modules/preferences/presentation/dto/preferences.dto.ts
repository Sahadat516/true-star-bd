import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsArray, ValidateNested, IsInt, IsDefined, NotContains } from 'class-validator';
import { Type } from 'class-transformer';

export class PreferenceEntryDto {
  @ApiProperty({ example: 'theme' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @NotContains('sys_', { message: 'Reserved category prefix "sys_" is not allowed' })
  category: string;

  @ApiProperty({ example: 'colorMode' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @NotContains('internal_', { message: 'Reserved key prefix "internal_" is not allowed' })
  key: string;

  @ApiProperty({ example: 'dark' })
  @IsDefined()
  value: any;
}

export class UpdatePreferencesDto {
  @ApiProperty({ type: [PreferenceEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PreferenceEntryDto)
  updates: PreferenceEntryDto[];

  @ApiProperty({ example: 1, description: 'Optimistic locking version' })
  @IsInt()
  currentVersion: number;
}
