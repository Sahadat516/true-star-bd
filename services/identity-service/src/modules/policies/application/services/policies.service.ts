import { Injectable } from '@nestjs/common';
import { CreatePoliciesDto, PoliciesResponseDto } from '../dto/policies.dto';

@Injectable()
export class PoliciesService {
  async handleExample(dto: CreatePoliciesDto): Promise<PoliciesResponseDto> {
    throw new Error('Not implemented');
  }
}
