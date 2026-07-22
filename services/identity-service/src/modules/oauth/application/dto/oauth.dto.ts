import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateOauthDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class OauthResponseDto {
  @ApiProperty()
  id: string;
}
