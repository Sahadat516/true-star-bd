import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';

export class RegistrationResponseDto {
  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  response: any;
}

export class AuthenticationResponseDto {
  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  response: any;
}

export class RenamePasskeyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}
