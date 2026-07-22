import { Injectable } from '@nestjs/common';
import { CreateAuthDto, AuthResponseDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  async handleExample(dto: CreateAuthDto): Promise<AuthResponseDto> {
    throw new Error('Not implemented');
  }
}
