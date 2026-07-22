import { Injectable } from '@nestjs/common';
import { CreateAdminDto, AdminResponseDto } from '../dto/admin.dto';

@Injectable()
export class AdminService {
  async handleExample(dto: CreateAdminDto): Promise<AdminResponseDto> {
    throw new Error('Not implemented');
  }
}
