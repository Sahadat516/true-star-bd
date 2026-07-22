import { Injectable } from '@nestjs/common';
import { CreateRecoveryDto, RecoveryResponseDto } from '../dto/recovery.dto';

@Injectable()
export class RecoveryService {
  async handleExample(dto: CreateRecoveryDto): Promise<RecoveryResponseDto> {
    throw new Error('Not implemented');
  }
}
