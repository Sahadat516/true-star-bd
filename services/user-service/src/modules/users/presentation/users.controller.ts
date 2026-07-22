import { Controller, Post, Body, Headers, Get, Param, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { CreateUserDto } from './dto/users.dto';
import { CreateUserDomain } from '../application/use-cases/create-user.use-case';
import { GetUser } from '../application/use-cases/get-user.use-case';
import { ManageUserLifecycle } from '../application/use-cases/manage-lifecycle.use-case';

@ApiTags('User Domain Foundation')
@Controller('users')
export class UsersController {
  constructor(
    private readonly createUserDomain: CreateUserDomain,
    private readonly getUser: GetUser,
    private readonly manageLifecycle: ManageUserLifecycle
  ) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get User by ID' })
  async getById(@Param('id') id: string) {
    return this.getUser.getById(id);
  }

  @Get('by-identity/:identityId')
  @ApiOperation({ summary: 'Get User by Identity ID' })
  async getByIdentityId(@Param('identityId') identityId: string) {
    return this.getUser.getByIdentityId(identityId);
  }

  @Post()
  @ApiOperation({ summary: 'Create User Profile Foundation' })
  async createUser(@Body() dto: CreateUserDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.createUserDomain.execute(dto, correlationId || crypto.randomUUID());
  }

  @Post(':id/archive')
  @HttpCode(200)
  @ApiOperation({ summary: 'Soft archive a user profile' })
  async archiveUser(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.archiveUser(id, correlationId || crypto.randomUUID());
  }

  @Post(':id/restore')
  @HttpCode(200)
  @ApiOperation({ summary: 'Restore an archived user profile' })
  async restoreUser(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.restoreUser(id, correlationId || crypto.randomUUID());
  }
}
