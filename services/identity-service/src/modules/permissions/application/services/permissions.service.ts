import { Injectable } from '@nestjs/common';
import { CreatePermissionsDto, PermissionsResponseDto } from '../dto/permissions.dto';

@Injectable()
export class PermissionsService {
  async handleExample(dto: CreatePermissionsDto): Promise<PermissionsResponseDto> {
    throw new Error('Not implemented');
  }
}
