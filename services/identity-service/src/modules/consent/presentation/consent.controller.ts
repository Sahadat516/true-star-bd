import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConsentService } from '../application/services/consent.service';
import { CreateConsentDto, ConsentResponseDto } from '../application/dto/consent.dto';

@ApiTags('Consent')
@Controller('consent')
export class ConsentController {
  constructor(private readonly service: ConsentService) {}

  @Post()
  @ApiOperation({ summary: 'Create new consent record' })
  @ApiResponse({ status: 201, type: ConsentResponseDto })
  async create(@Body() dto: CreateConsentDto): Promise<ConsentResponseDto> {
    return this.service.handleExample(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all consent' })
  async findAll() {
    return [];
  }
}
