import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class InitiateUploadDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  fileSize: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class CompleteUploadDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  hashDigest: string;
}
