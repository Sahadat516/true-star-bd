import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, IsUUID, IsOptional, IsEnum } from 'class-validator';

export enum CredentialType {
  PASSWORD = 'password',
  PASSKEY = 'passkey',
  OAUTH = 'oauth',
  API_KEY = 'api_key',
  PAT = 'personal_access_token',
}

export class ChangePasswordRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty()
  @IsString()
  @MinLength(12)
  newPassword: string;
}

export class CredentialResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: CredentialType })
  type: CredentialType;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: Date;
}
