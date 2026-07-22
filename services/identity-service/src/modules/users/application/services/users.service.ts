import { Injectable } from '@nestjs/common';
import { CreateUsersDto, UsersResponseDto } from '../dto/users.dto';

@Injectable()
export class UsersService {
  async handleExample(dto: CreateUsersDto): Promise<UsersResponseDto> {
    throw new Error('Not implemented');
  }
}
