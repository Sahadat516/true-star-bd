import { Controller, Get, Post, Patch, Param, Body, Headers, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { UpdateLocalizationRequest, LocalizationResponse, SupportedLocaleResponse } from './dto/localization.dto';
import { CreateLocale } from '../application/use-cases/create-locale.use-case';
import { GetLocale } from '../application/use-cases/get-locale.use-case';
import { UpdateLocale } from '../application/use-cases/update-locale.use-case';
import { ResetLocale } from '../application/use-cases/reset-locale.use-case';
import { LocalizationNotFoundException } from '../application/errors/localization.errors';

@ApiTags('Localization')
@Controller()
export class LocalizationController {
  constructor(
    private readonly createLocale: CreateLocale,
    private readonly getLocale: GetLocale,
    private readonly updateLocale: UpdateLocale,
    private readonly resetLocale: ResetLocale
  ) {}

  @Get('users/:userId/localization')
  @ApiOperation({ summary: 'Get localization settings for user' })
  @ApiResponse({ status: 200, type: LocalizationResponse })
  @ApiResponse({ status: 404, description: 'Not found' })
  async get(@Param('userId') userId: string) {
    try {
      return await this.getLocale.execute(userId);
    } catch (e: any) {
      if (e.status === 404) throw new LocalizationNotFoundException();
      throw e;
    }
  }

  @Post('users/:userId/localization')
  @HttpCode(201)
  @ApiOperation({ summary: 'Initialize localization settings for user' })
  @ApiResponse({ status: 201, type: LocalizationResponse })
  @ApiResponse({ status: 409, description: 'Already exists' })
  async create(@Param('userId') userId: string) {
    return this.createLocale.execute(userId);
  }

  @Patch('users/:userId/localization')
  @ApiOperation({ summary: 'Update localization settings' })
  @ApiHeader({ name: 'x-correlation-id', required: false })
  @ApiResponse({ status: 200, type: LocalizationResponse })
  @ApiResponse({ status: 409, description: 'Optimistic lock conflict' })
  async update(
    @Param('userId') userId: string,
    @Body() dto: UpdateLocalizationRequest,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    // Destructure currentVersion safely
    const { currentVersion, ...payload } = dto;
    return this.updateLocale.execute(userId, payload, currentVersion);
  }

  @Post('users/:userId/localization/reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset localization to defaults' })
  @ApiResponse({ status: 200, type: LocalizationResponse })
  async reset(@Param('userId') userId: string) {
    return this.resetLocale.execute(userId);
  }

  @Get('localization/supported-locales')
  @ApiOperation({ summary: 'List supported locales' })
  @ApiResponse({ status: 200, type: [SupportedLocaleResponse] })
  async getSupportedLocales() {
    return [
      { code: 'en-US', name: 'English (United States)' },
      { code: 'fr-FR', name: 'French (France)' }
    ];
  }

  @Get('localization/supported-languages')
  @ApiOperation({ summary: 'List supported languages' })
  @ApiResponse({ status: 200, type: [SupportedLocaleResponse] })
  async getSupportedLanguages() {
    return [
      { code: 'en', name: 'English' },
      { code: 'fr', name: 'French' }
    ];
  }

  @Get('localization/supported-timezones')
  @ApiOperation({ summary: 'List supported timezones' })
  @ApiResponse({ status: 200, type: [SupportedLocaleResponse] })
  async getSupportedTimezones() {
    return [
      { code: 'UTC', name: 'Coordinated Universal Time' },
      { code: 'America/New_York', name: 'Eastern Time' }
    ];
  }
}
