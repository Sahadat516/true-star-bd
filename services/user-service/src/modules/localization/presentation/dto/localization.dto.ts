import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, Matches, IsIn, IsInt, IsNotEmpty } from 'class-validator';

export class CreateLocalizationRequest {}

export class UpdateLocalizationRequest {
  @ApiPropertyOptional({ example: 'en-US' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2,3}-[A-Z]{2}$/, { message: 'localeCode must follow xx-XX format' })
  localeCode?: string;

  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2,3}$/, { message: 'languageCode must be ISO 639-1' })
  languageCode?: string;

  @ApiPropertyOptional({ example: 'US' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/, { message: 'countryCode must be ISO 3166-1 alpha-2' })
  countryCode?: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ example: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiPropertyOptional({ example: '24h', enum: ['12h', '24h'] })
  @IsOptional()
  @IsIn(['12h', '24h'])
  timeFormat?: string;

  @ApiPropertyOptional({ example: 'en-US' })
  @IsOptional()
  @IsString()
  numberFormat?: string;

  @ApiPropertyOptional({ example: 'METRIC', enum: ['METRIC', 'IMPERIAL'] })
  @IsOptional()
  @IsIn(['METRIC', 'IMPERIAL'])
  measurementSystem?: string;

  @ApiPropertyOptional({ example: 'GREGORIAN' })
  @IsOptional()
  @IsString()
  calendarSystem?: string;

  @ApiPropertyOptional({ example: 'LTR', enum: ['LTR', 'RTL', 'AUTO'] })
  @IsOptional()
  @IsIn(['LTR', 'RTL', 'AUTO'])
  textDirection?: string;

  @ApiProperty({ description: 'Current version for optimistic locking' })
  @IsNotEmpty()
  @IsInt()
  currentVersion: number;
}

export class LocalizationResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  localeCode: string;

  @ApiProperty()
  languageCode: string;

  @ApiProperty()
  countryCode: string;

  @ApiProperty()
  timezone: string;

  @ApiProperty()
  dateFormat: string;

  @ApiProperty()
  timeFormat: string;

  @ApiProperty()
  numberFormat: string;

  @ApiProperty()
  measurementSystem: string;

  @ApiProperty()
  calendarSystem: string;

  @ApiProperty()
  textDirection: string;

  @ApiProperty()
  version: number;

  @ApiProperty()
  createdAt: Date;
}

export class SupportedLocaleResponse {
  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;
}
