import { Controller, Post, Body, Headers, Get, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { CreatePermissionDto, AuthorizeCheckDto, AuthorizeBatchDto } from './dto/permissions.dto';
import { ManagePermissions } from '../application/use-cases/manage-permissions.use-case';
import { PolicyEngine } from '../../policies/application/engine/policy-engine';

@ApiTags('Permissions & Authorization (ABAC)')
@Controller('authorize')
export class PermissionsController {
  constructor(
    private readonly managePermissions: ManagePermissions,
    private readonly policyEngine: PolicyEngine
  ) {}

  @Post('/permissions')
  @ApiOperation({ summary: 'Create a permission' })
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.managePermissions.create(dto.resource, dto.action, dto.description);
  }

  @Get('/permissions')
  @ApiOperation({ summary: 'List permissions' })
  async listPermissions() {
    return this.managePermissions.list();
  }

  @Post('/check')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluate single permission and ABAC policy' })
  async check(@Body() dto: AuthorizeCheckDto, @Headers('x-correlation-id') correlationId?: string) {
    const result = await this.policyEngine.check(dto.userId, dto.resource, dto.action, dto.attributes || {}, correlationId || crypto.randomUUID());
    return { allowed: result };
  }

  @Post('/batch')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluate batch permissions' })
  async checkBatch(@Body() dto: AuthorizeBatchDto, @Headers('x-correlation-id') correlationId?: string) {
    const results = await this.policyEngine.checkBatch(dto.userId, dto.checks, correlationId || crypto.randomUUID());
    return { allowed: results };
  }
}
