import { Controller, Post, Body, Headers, Get, Param, Patch, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { UpdateProfileDto } from './dto/profile.dto';
import { GetProfile } from '../application/use-cases/get-profile.use-case';
import { UpdateProfile } from '../application/use-cases/update-profile.use-case';
import { CalculateProfileCompletion } from '../application/use-cases/calculate-completion.use-case';
import { ManageProfileLifecycle } from '../application/use-cases/manage-profile-lifecycle.use-case';

@ApiTags('User Profile')
@Controller('profiles')
export class ProfileController {
  constructor(
    private readonly getProfile: GetProfile,
    private readonly updateProfile: UpdateProfile,
    private readonly calculateCompletion: CalculateProfileCompletion,
    private readonly manageLifecycle: ManageProfileLifecycle
  ) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Get profile' })
  async get(@Param('userId') userId: string) {
    return this.getProfile.execute(userId);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'Update profile' })
  async update(@Param('userId') userId: string, @Body() dto: UpdateProfileDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.updateProfile.execute(userId, dto, correlationId || crypto.randomUUID());
  }

  @Get(':userId/completion')
  @ApiOperation({ summary: 'Calculate and fetch profile completion score' })
  async completion(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.calculateCompletion.execute(userId, correlationId || crypto.randomUUID());
  }

  @Post(':userId/archive')
  @HttpCode(200)
  @ApiOperation({ summary: 'Soft archive profile' })
  async archive(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.archive(userId, correlationId || crypto.randomUUID());
  }

  @Post(':userId/restore')
  @HttpCode(200)
  @ApiOperation({ summary: 'Restore profile' })
  async restore(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.restore(userId, correlationId || crypto.randomUUID());
  }
}
