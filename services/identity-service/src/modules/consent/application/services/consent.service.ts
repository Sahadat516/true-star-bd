import { Injectable } from '@nestjs/common';
import { CreateConsentDto, ConsentResponseDto } from '../dto/consent.dto';

@Injectable()
export class ConsentService {
  async handleExample(dto: CreateConsentDto): Promise<ConsentResponseDto> {
    throw new Error('Not implemented');
  }
}
