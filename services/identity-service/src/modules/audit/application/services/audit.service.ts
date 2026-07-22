import { Injectable } from '@nestjs/common';
import { CreateAuditDto, AuditResponseDto } from '../dto/audit.dto';

@Injectable()
export class AuditService {
  async handleExample(dto: CreateAuditDto): Promise<AuditResponseDto> {
    throw new Error('Not implemented');
  }
}
