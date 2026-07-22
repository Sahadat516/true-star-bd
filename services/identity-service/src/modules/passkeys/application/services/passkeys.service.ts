import { Injectable } from '@nestjs/common';
import { CreatePasskeysDto, PasskeysResponseDto } from '../dto/passkeys.dto';

@Injectable()
export class PasskeysService {
  async handleExample(dto: CreatePasskeysDto): Promise<PasskeysResponseDto> {
    throw new Error('Not implemented');
  }
}
