import { Controller, Post, Body, Headers, Get, Param, Patch, Delete, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { UpdatePreferencesDto } from './dto/preferences.dto';
import { CreatePreferences } from '../application/use-cases/create-preferences.use-case';
import { GetPreferences } from '../application/use-cases/get-preferences.use-case';
import { UpdatePreferences } from '../application/use-cases/update-preferences.use-case';
import { ManagePreferencesLifecycle } from '../application/use-cases/manage-preferences-lifecycle.use-case';
import { InitializeDefaults } from '../application/use-cases/initialize-defaults.use-case';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../application/repositories/preferences.repository.interface';
import { Inject } from '@nestjs/common';

@ApiTags('User Preferences')
@Controller('users/:userId/preferences')
export class PreferencesController {
  constructor(
    private readonly createPreferences: CreatePreferences,
    private readonly getPreferences: GetPreferences,
    private readonly updatePreferences: UpdatePreferences,
    private readonly manageLifecycle: ManagePreferencesLifecycle,
    private readonly initializeDefaults: InitializeDefaults,
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get User Preferences' })
  @ApiResponse({ status: 200, description: 'Returns preference collection and version' })
  async get(@Param('userId') userId: string) {
    return this.getPreferences.execute(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create empty preferences container' })
  @ApiResponse({ status: 201, description: 'Container created' })
  async create(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.createPreferences.execute(userId, correlationId || crypto.randomUUID());
  }

  @Patch()
  @ApiOperation({ summary: 'Update preferences (Optimistic Locking)' })
  @ApiResponse({ status: 200, description: 'Preferences updated' })
  @ApiResponse({ status: 409, description: 'Version conflict' })
  async update(@Param('userId') userId: string, @Body() dto: UpdatePreferencesDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.updatePreferences.execute(userId, dto, correlationId || crypto.randomUUID());
  }

  @Delete()
  @HttpCode(200)
  @ApiOperation({ summary: 'Archive user preferences' })
  async archive(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.archive(userId, correlationId || crypto.randomUUID());
  }

  @Post('reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset preferences to defaults' })
  async reset(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.initializeDefaults.execute(userId, correlationId || crypto.randomUUID());
  }
}
