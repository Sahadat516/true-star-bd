import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProfileService } from '../application/services/profile.service';
import { CreateProfileDto, ProfileResponseDto } from '../application/dto/profile.dto';

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  @Post()
  @ApiOperation({ summary: 'Create new profile record' })
  @ApiResponse({ status: 201, type: ProfileResponseDto })
  async create(@Body() dto: CreateProfileDto): Promise<any> {
    return this.service.initializeDefaultProfile('00000000-0000-0000-0000-000000000000');
  }

  @Get()
  @ApiOperation({ summary: 'Get all profile' })
  async findAll() {
    return [];
  }
}
