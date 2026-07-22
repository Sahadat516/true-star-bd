import { Controller, Post, Body, Headers, Get, Param, Put, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { EvaluateRiskDto, UpdateRiskPolicyDto } from './dto/risk.dto';
import { RiskEngine } from '../application/engine/risk-engine';
import { ManageRiskPolicies } from '../application/use-cases/manage-risk-policies.use-case';

@ApiTags('Adaptive Risk Engine (Internal)')
@Controller('internal/risk')
export class RiskController {
  constructor(
    private readonly riskEngine: RiskEngine,
    private readonly managePolicies: ManageRiskPolicies,
  ) {}

  @Post('evaluate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluate contextual risk for an action' })
  async evaluateRisk(@Body() dto: EvaluateRiskDto, @Headers('x-correlation-id') correlationId?: string) {
    const traceId = correlationId || crypto.randomUUID();
    return this.riskEngine.evaluate(dto.userId, dto.context, traceId);
  }

  @Get('assessments/:id')
  @ApiOperation({ summary: 'Retrieve a risk assessment by ID' })
  async getAssessment(@Param('id') id: string) {
    return this.managePolicies.getAssessment(id);
  }

  @Get('policies')
  @ApiOperation({ summary: 'List risk evaluation policies' })
  async listPolicies() {
    return this.managePolicies.list();
  }

  @Put('policies/:id')
  @ApiOperation({ summary: 'Update a risk policy' })
  async updatePolicy(@Param('id') id: string, @Body() dto: UpdateRiskPolicyDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.managePolicies.update(id, dto, correlationId || crypto.randomUUID());
  }
}
