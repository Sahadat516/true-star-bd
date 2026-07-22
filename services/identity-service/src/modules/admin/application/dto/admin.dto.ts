import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateAdminDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class AdminResponseDto {
  @ApiProperty()
  id: string;
}
