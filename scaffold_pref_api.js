const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Errors
createFile('src/modules/preferences/application/errors/preferences.errors.ts', `
import { HttpException, HttpStatus } from '@nestjs/common';

export class PreferencesNotFoundException extends HttpException {
  constructor() {
    super('Preferences not found', HttpStatus.NOT_FOUND);
  }
}

export class DuplicatePreferenceException extends HttpException {
  constructor() {
    super('Duplicate preference keys provided', HttpStatus.BAD_REQUEST);
  }
}

export class InvalidPreferenceKeyException extends HttpException {
  constructor(reason: string) {
    super(\`Invalid preference key: \${reason}\`, HttpStatus.BAD_REQUEST);
  }
}

export class InvalidPreferenceValueException extends HttpException {
  constructor() {
    super('Invalid preference value size', HttpStatus.BAD_REQUEST);
  }
}
`);

// 2. DTOs
createFile('src/modules/preferences/presentation/dto/preferences.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsArray, ValidateNested, IsInt, IsDefined, NotContains } from 'class-validator';
import { Type } from 'class-transformer';

export class PreferenceEntryDto {
  @ApiProperty({ example: 'theme' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @NotContains('sys_', { message: 'Reserved category prefix "sys_" is not allowed' })
  category: string;

  @ApiProperty({ example: 'colorMode' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @NotContains('internal_', { message: 'Reserved key prefix "internal_" is not allowed' })
  key: string;

  @ApiProperty({ example: 'dark' })
  @IsDefined()
  value: any;
}

export class UpdatePreferencesDto {
  @ApiProperty({ type: [PreferenceEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PreferenceEntryDto)
  updates: PreferenceEntryDto[];

  @ApiProperty({ example: 1, description: 'Optimistic locking version' })
  @IsInt()
  currentVersion: number;
}
`);

// 3. Update Use Case
createFile('src/modules/preferences/application/use-cases/update-preferences.use-case.ts', `
import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { UpdatePreferencesDto } from '../../presentation/dto/preferences.dto';
import { DuplicatePreferenceException, InvalidPreferenceValueException } from '../errors/preferences.errors';

@Injectable()
export class UpdatePreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository
  ) {}

  async execute(userId: string, dto: UpdatePreferencesDto, correlationId: string) {
    // Validate uniqueness
    const keys = new Set();
    for (const update of dto.updates) {
      const composite = \`\${update.category}:\${update.key}\`;
      if (keys.has(composite)) {
        throw new DuplicatePreferenceException();
      }
      keys.add(composite);
      
      // Validate value size (e.g. max 10KB stringified)
      if (JSON.stringify(update.value).length > 10240) {
        throw new InvalidPreferenceValueException();
      }
    }

    return this.repo.update(userId, dto.updates, dto.currentVersion);
  }
}
`);

// 4. Controller
createFile('src/modules/preferences/presentation/preferences.controller.ts', `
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
    // Direct repository read for queries
    return this.repo.findByUserId(userId);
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
`);

// 5. Module Registration Update
let modulePath = path.join(basePath, 'src', 'modules', 'preferences', 'preferences.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');

if (!moduleContent.includes('PreferencesController')) {
  moduleContent = moduleContent.replace(
    "import { Module } from '@nestjs/common';",
    "import { Module } from '@nestjs/common';\nimport { PreferencesController } from './presentation/preferences.controller';\nimport { UpdatePreferences } from './application/use-cases/update-preferences.use-case';"
  );
  moduleContent = moduleContent.replace(
    "providers: [",
    "controllers: [PreferencesController],\n  providers: [\n    UpdatePreferences,"
  );
  fs.writeFileSync(modulePath, moduleContent);
}

// 6. Fix missing method in interface if needed (already created in 03.4.2 but we bypassed getPreferences use-case for the direct query. GetPreferences use-case was created earlier, we can keep it as is.)

console.log('Successfully scaffolded the Preferences API Layer.');
