import { Injectable } from '@nestjs/common';
import { CreateMfaDto, MfaResponseDto } from '../dto/mfa.dto';

@Injectable()
export class MfaService {
  async handleExample(dto: CreateMfaDto): Promise<MfaResponseDto> {
    throw new Error('Not implemented');
  }
}
