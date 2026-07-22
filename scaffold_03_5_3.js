const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. DTOs
createFile('src/modules/localization/presentation/dto/localization.dto.ts', `
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, Matches, IsIn, IsInt, IsNotEmpty } from 'class-validator';

export class CreateLocalizationRequest {}

export class UpdateLocalizationRequest {
  @ApiPropertyOptional({ example: 'en-US' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2,3}-[A-Z]{2}$/, { message: 'localeCode must follow xx-XX format' })
  localeCode?: string;

  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2,3}$/, { message: 'languageCode must be ISO 639-1' })
  languageCode?: string;

  @ApiPropertyOptional({ example: 'US' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/, { message: 'countryCode must be ISO 3166-1 alpha-2' })
  countryCode?: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ example: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiPropertyOptional({ example: '24h', enum: ['12h', '24h'] })
  @IsOptional()
  @IsIn(['12h', '24h'])
  timeFormat?: string;

  @ApiPropertyOptional({ example: 'en-US' })
  @IsOptional()
  @IsString()
  numberFormat?: string;

  @ApiPropertyOptional({ example: 'METRIC', enum: ['METRIC', 'IMPERIAL'] })
  @IsOptional()
  @IsIn(['METRIC', 'IMPERIAL'])
  measurementSystem?: string;

  @ApiPropertyOptional({ example: 'GREGORIAN' })
  @IsOptional()
  @IsString()
  calendarSystem?: string;

  @ApiPropertyOptional({ example: 'LTR', enum: ['LTR', 'RTL', 'AUTO'] })
  @IsOptional()
  @IsIn(['LTR', 'RTL', 'AUTO'])
  textDirection?: string;

  @ApiProperty({ description: 'Current version for optimistic locking' })
  @IsNotEmpty()
  @IsInt()
  currentVersion: number;
}

export class LocalizationResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  localeCode: string;

  @ApiProperty()
  languageCode: string;

  @ApiProperty()
  countryCode: string;

  @ApiProperty()
  timezone: string;

  @ApiProperty()
  dateFormat: string;

  @ApiProperty()
  timeFormat: string;

  @ApiProperty()
  numberFormat: string;

  @ApiProperty()
  measurementSystem: string;

  @ApiProperty()
  calendarSystem: string;

  @ApiProperty()
  textDirection: string;

  @ApiProperty()
  version: number;

  @ApiProperty()
  createdAt: Date;
}

export class SupportedLocaleResponse {
  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;
}
`);

// 2. Errors
createFile('src/modules/localization/application/errors/localization.errors.ts', `
import { HttpException, HttpStatus } from '@nestjs/common';

export class LocalizationNotFoundException extends HttpException {
  constructor() {
    super('Localization settings not found', HttpStatus.NOT_FOUND);
  }
}

export class LocalizationAlreadyExistsException extends HttpException {
  constructor() {
    super('Localization settings already exist for this user', HttpStatus.CONFLICT);
  }
}

export class UnsupportedLocaleException extends HttpException {
  constructor(locale: string) {
    super(\`Unsupported locale: \${locale}\`, HttpStatus.BAD_REQUEST);
  }
}

export class UnsupportedLanguageException extends HttpException {
  constructor(lang: string) {
    super(\`Unsupported language: \${lang}\`, HttpStatus.BAD_REQUEST);
  }
}

export class UnsupportedTimezoneException extends HttpException {
  constructor(tz: string) {
    super(\`Unsupported timezone: \${tz}\`, HttpStatus.BAD_REQUEST);
  }
}

export class InvalidLocalizationRequestException extends HttpException {
  constructor(reason: string) {
    super(\`Invalid localization request: \${reason}\`, HttpStatus.BAD_REQUEST);
  }
}
`);

// 3. Controller
createFile('src/modules/localization/presentation/localization.controller.ts', `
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
`);

// 4. Update Module
const modulePath = path.join(basePath, 'src', 'modules', 'localization', 'localization.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');

if (!moduleContent.includes('controllers: [LocalizationController]')) {
  moduleContent = moduleContent.replace(
    'import { ResetLocale } from \'./application/use-cases/reset-locale.use-case\';',
    'import { ResetLocale } from \'./application/use-cases/reset-locale.use-case\';\nimport { LocalizationController } from \'./presentation/localization.controller\';'
  );
  moduleContent = moduleContent.replace(
    'providers: [',
    'controllers: [LocalizationController],\n  providers: ['
  );
  fs.writeFileSync(modulePath, moduleContent);
}

// 5. Documentation
createFile('docs/USER_LOCALIZATION_API.md', `
# Localization API Documentation (Sprint 03.5.3)

## OpenAPI Implementation
The Localization REST API strictly adheres to OpenAPI v3 specifications. All data transfer objects (DTOs) are decorated using \`@nestjs/swagger\`.

## Exposed Routes
1. \`GET /users/{userId}/localization\`
   - Retrieves the aggregate record.
2. \`POST /users/{userId}/localization\`
   - Scaffolds a new user aggregate using system defaults.
3. \`PATCH /users/{userId}/localization\`
   - Partially updates the locale context.
   - Enforces optimistic locking via \`currentVersion\`.
4. \`POST /users/{userId}/localization/reset\`
   - Atomically resets context to baseline defaults.
5. \`GET /localization/supported-*\`
   - Master reference endpoints for front-end rendering clients.
`);

console.log('Successfully scaffolded Localization API Layer (03.5.3).');
