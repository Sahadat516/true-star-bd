import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdminService } from '../application/services/admin.service';
import { CreateAdminDto, AdminResponseDto } from '../application/dto/admin.dto';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Post()
  @ApiOperation({ summary: 'Create new admin record' })
  @ApiResponse({ status: 201, type: AdminResponseDto })
  async create(@Body() dto: CreateAdminDto): Promise<AdminResponseDto> {
    return this.service.handleExample(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all admin' })
  async findAll() {
    return [];
  }
}
