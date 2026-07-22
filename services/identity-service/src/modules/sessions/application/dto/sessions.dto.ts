import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateSessionsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class SessionsResponseDto {
  @ApiProperty()
  id: string;
}
