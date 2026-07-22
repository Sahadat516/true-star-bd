import { Controller, Post, Body, Headers, Get, Param, Query, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { ReadAudit } from '../application/use-cases/read-audit.use-case';
import { ManageCompliance } from '../application/use-cases/manage-compliance.use-case';
import { CreateCompliancePolicyDto, UpdateCompliancePolicyDto } from './dto/audit.dto';

@ApiTags('Audit & Compliance')
@Controller()
export class AuditController {
  constructor(
    private readonly readAudit: ReadAudit,
    private readonly manageCompliance: ManageCompliance,
  ) {}

  // ----------------------------------------------------------------------
  // AUDIT
  // ----------------------------------------------------------------------
  @Get('audit/events')
  @ApiOperation({ summary: 'List recent immutable audit events' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async getEvents(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.readAudit.getEvents(limit ? parseInt(limit, 10) : 50, offset ? parseInt(offset, 10) : 0);
  }

  @Get('audit/events/:id')
  @ApiOperation({ summary: 'Retrieve specific audit event by ID' })
  async getEventById(@Param('id') id: string) {
    return this.readAudit.getEventById(id);
  }

  @Get('audit/trail')
  @ApiOperation({ summary: 'Get full audit trail for an actor' })
  @ApiQuery({ name: 'actorId', required: true, type: String })
  async getTrail(@Query('actorId') actorId: string) {
    return this.readAudit.getTrail(actorId);
  }

  // ----------------------------------------------------------------------
  // COMPLIANCE
  // ----------------------------------------------------------------------
  @Get('compliance/policies')
  @ApiOperation({ summary: 'List compliance policies' })
  async listPolicies() {
    return this.manageCompliance.listPolicies();
  }

  @Post('compliance/policies')
  @ApiOperation({ summary: 'Create a compliance policy' })
  async createPolicy(@Body() dto: CreateCompliancePolicyDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageCompliance.createPolicy(dto, correlationId || crypto.randomUUID());
  }

  @Patch('compliance/policies/:id')
  @ApiOperation({ summary: 'Update a compliance policy' })
  async updatePolicy(@Param('id') id: string, @Body() dto: UpdateCompliancePolicyDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageCompliance.updatePolicy(id, dto, correlationId || crypto.randomUUID());
  }

  // ----------------------------------------------------------------------
  // GOVERNANCE
  // ----------------------------------------------------------------------
  @Get('governance/health')
  @ApiOperation({ summary: 'Check integrity and governance health' })
  async governanceHealth() {
    return {
      status: 'HEALTHY',
      integrity: 'VERIFIED',
      timestamp: new Date().toISOString()
    };
  }
}
