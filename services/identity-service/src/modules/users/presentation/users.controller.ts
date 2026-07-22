import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from '../application/services/users.service';
import { CreateUsersDto, UsersResponseDto } from '../application/dto/users.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create new users record' })
  @ApiResponse({ status: 201, type: UsersResponseDto })
  async create(@Body() dto: CreateUsersDto): Promise<UsersResponseDto> {
    return this.service.handleExample(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  async findAll() {
    return [];
  }
}
