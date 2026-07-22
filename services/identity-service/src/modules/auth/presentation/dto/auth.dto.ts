import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongP@ssw0rd!' })
  @IsString()
  @IsNotEmpty()
  @MinLength(12)
  password: string;
}

export class UserRegistrationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;
}


export class AuthenticateDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongP@ssw0rd!' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class AuthenticationResultDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  authenticatedAt: Date;

  @ApiProperty({ description: 'Indicates the next stage of the pipeline (e.g., SESSION_INITIALIZATION, MFA_REQUIRED)' })
  nextStep: string;
}
