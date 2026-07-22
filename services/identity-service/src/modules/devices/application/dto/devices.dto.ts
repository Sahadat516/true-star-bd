import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateDevicesDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class DevicesResponseDto {
  @ApiProperty()
  id: string;
}
