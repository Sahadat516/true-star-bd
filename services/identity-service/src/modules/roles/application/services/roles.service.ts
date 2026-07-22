import { Injectable } from '@nestjs/common';
import { CreateRolesDto, RolesResponseDto } from '../dto/roles.dto';

@Injectable()
export class RolesService {
  async handleExample(dto: CreateRolesDto): Promise<RolesResponseDto> {
    throw new Error('Not implemented');
  }
}
