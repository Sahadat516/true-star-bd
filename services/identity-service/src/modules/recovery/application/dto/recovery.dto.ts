import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateRecoveryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class RecoveryResponseDto {
  @ApiProperty()
  id: string;
}
