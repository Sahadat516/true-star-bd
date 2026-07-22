import { Controller, Post, Body, Headers, Get, Patch, Delete, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { CreateRoleDto, UpdateRoleDto } from './dto/roles.dto';
import { ManageRoles } from '../application/use-cases/manage-roles.use-case';

@ApiTags('Roles (RBAC)')
@Controller('roles')
export class RolesController {
  constructor(private readonly manageRoles: ManageRoles) {}

  @Post()
  @ApiOperation({ summary: 'Create a new role' })
  async createRole(@Body() dto: CreateRoleDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageRoles.create(dto.name, dto.description, correlationId || crypto.randomUUID());
  }

  @Get()
  @ApiOperation({ summary: 'List roles' })
  async listRoles() {
    return this.manageRoles.list();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a role' })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageRoles.update(id, dto.name, dto.description, correlationId || crypto.randomUUID());
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a role' })
  async deleteRole(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    await this.manageRoles.delete(id, correlationId || crypto.randomUUID());
    return { success: true };
  }
}
