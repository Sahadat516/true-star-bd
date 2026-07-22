import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PoliciesService } from '../application/services/policies.service';
import { CreatePoliciesDto, PoliciesResponseDto } from '../application/dto/policies.dto';

@ApiTags('Policies')
@Controller('policies')
export class PoliciesController {
  constructor(private readonly service: PoliciesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new policies record' })
  @ApiResponse({ status: 201, type: PoliciesResponseDto })
  async create(@Body() dto: CreatePoliciesDto): Promise<PoliciesResponseDto> {
    return this.service.handleExample(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all policies' })
  async findAll() {
    return [];
  }
}
