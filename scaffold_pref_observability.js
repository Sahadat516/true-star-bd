const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Integration Events (Versioned, strict payload)
createFile('src/modules/preferences/application/events/preference-integration.events.ts', `
export interface IntegrationEventMetadata {
  correlationId: string;
  traceId?: string;
  timestamp: string;
}

export abstract class BaseIntegrationEvent {
  public readonly eventId: string;
  public readonly eventVersion = '1.0';
  constructor(public readonly aggregateId: string, public readonly metadata: IntegrationEventMetadata) {
    this.eventId = require('crypto').randomUUID();
  }
}

export class UserPreferencesUpdatedIntegrationEvent extends BaseIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    public readonly payload: any,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}
`);

// 2. Cache Abstraction
createFile('src/modules/preferences/infrastructure/cache/preference.cache.interface.ts', `
import { UserPreferences, PreferenceEntry } from '@prisma/client';

export interface IPreferenceCache {
  get(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null>;
  set(userId: string, data: UserPreferences & { entries: PreferenceEntry[] }, ttlSeconds?: number): Promise<void>;
  invalidate(userId: string): Promise<void>;
}

export const PREFERENCE_CACHE = 'PREFERENCE_CACHE';
`);

createFile('src/modules/preferences/infrastructure/cache/memory-preference.cache.ts', `
import { Injectable, Logger } from '@nestjs/common';
import { IPreferenceCache } from './preference.cache.interface';
import { UserPreferences, PreferenceEntry } from '@prisma/client';

@Injectable()
export class MemoryPreferenceCache implements IPreferenceCache {
  private cache = new Map<string, { data: any, expiresAt: number }>();
  private readonly logger = new Logger(MemoryPreferenceCache.name);

  async get(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null> {
    const hit = this.cache.get(userId);
    if (!hit) return null;
    if (Date.now() > hit.expiresAt) {
      this.cache.delete(userId);
      return null;
    }
    return hit.data;
  }

  async set(userId: string, data: UserPreferences & { entries: PreferenceEntry[] }, ttlSeconds = 300): Promise<void> {
    this.cache.set(userId, { data, expiresAt: Date.now() + (ttlSeconds * 1000) });
  }

  async invalidate(userId: string): Promise<void> {
    this.cache.delete(userId);
    this.logger.log(\`Cache invalidated for user: \${userId}\`);
  }
}
`);

// 3. Metrics & Observability
createFile('src/modules/preferences/infrastructure/observability/preference.metrics.service.ts', `
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class PreferenceMetricsService {
  private readonly logger = new Logger(PreferenceMetricsService.name);

  recordRead(latencyMs: number, cacheHit: boolean) {
    // In production, this pushes to Prometheus/Datadog
    this.logger.log(JSON.stringify({ event: 'PREFERENCE_READ', latencyMs, cacheHit }));
  }

  recordWrite(latencyMs: number) {
    this.logger.log(JSON.stringify({ event: 'PREFERENCE_WRITE', latencyMs }));
  }

  recordValidationFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'PREFERENCE_VALIDATION_FAILURE', reason }));
  }
}
`);

createFile('src/modules/preferences/infrastructure/observability/preference.health.indicator.ts', `
import { Injectable } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../../application/repositories/preferences.repository.interface';
import { Inject } from '@nestjs/common';

@Injectable()
export class PreferenceHealthIndicator {
  constructor(@Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository) {}

  async isHealthy(): Promise<boolean> {
    try {
      // Light ping to DB
      await this.repo.exists('00000000-0000-0000-0000-000000000000');
      return true;
    } catch (e) {
      return false;
    }
  }
}
`);

// 4. Update Get Use Case to use Cache and Metrics
createFile('src/modules/preferences/application/use-cases/get-preferences.use-case.ts', `
import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { PREFERENCE_CACHE, IPreferenceCache } from '../../infrastructure/cache/preference.cache.interface';
import { PreferenceMetricsService } from '../../infrastructure/observability/preference.metrics.service';

@Injectable()
export class GetPreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository,
    @Inject(PREFERENCE_CACHE) private readonly cache: IPreferenceCache,
    private readonly metrics: PreferenceMetricsService
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    
    // 1. Try Cache
    const cached = await this.cache.get(userId);
    if (cached) {
      this.metrics.recordRead(Date.now() - start, true);
      return cached;
    }

    // 2. Fetch DB
    const preferences = await this.repo.findByUserId(userId);
    if (!preferences) throw new NotFoundException('Preferences not found');

    // 3. Set Cache
    await this.cache.set(userId, preferences);
    
    this.metrics.recordRead(Date.now() - start, false);
    return preferences;
  }
}
`);

// 5. Update Update Use Case to emit integration event, invalidate cache, and record metric
const updateUseCasePath = path.join(basePath, 'src/modules/preferences/application/use-cases/update-preferences.use-case.ts');
let updatedUseCaseCode = fs.readFileSync(updateUseCasePath, 'utf8');

updatedUseCaseCode = `
import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { UpdatePreferencesDto } from '../../presentation/dto/preferences.dto';
import { DuplicatePreferenceException, InvalidPreferenceValueException } from '../errors/preferences.errors';
import { PreferencePolicyEngine } from '../validation/preference.policy-engine';
import { PREFERENCE_CACHE, IPreferenceCache } from '../../infrastructure/cache/preference.cache.interface';
import { PreferenceMetricsService } from '../../infrastructure/observability/preference.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserPreferencesUpdatedIntegrationEvent } from '../events/preference-integration.events';

@Injectable()
export class UpdatePreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository,
    private readonly policyEngine: PreferencePolicyEngine,
    @Inject(PREFERENCE_CACHE) private readonly cache: IPreferenceCache,
    private readonly metrics: PreferenceMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, dto: UpdatePreferencesDto, correlationId: string) {
    const start = Date.now();
    const keys = new Set();
    
    try {
      for (const update of dto.updates) {
        const composite = \`\${update.category}:\${update.key}\`;
        if (keys.has(composite)) throw new DuplicatePreferenceException();
        keys.add(composite);
        
        if (JSON.stringify(update.value).length > 10240) throw new InvalidPreferenceValueException();
        
        this.policyEngine.validateUpdate(userId, update.category, update.key, update.value);
      }
    } catch(err: any) {
      this.metrics.recordValidationFailure(err.message);
      throw err;
    }

    const updated = await this.repo.update(userId, dto.updates, dto.currentVersion);
    
    // Invalidate Cache
    await this.cache.invalidate(userId);
    
    // Publish Integration Event
    this.eventEmitter.emit('integration.preferences.updated', new UserPreferencesUpdatedIntegrationEvent(
      userId,
      updated.version,
      dto.updates,
      { correlationId, timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
`;
fs.writeFileSync(updateUseCasePath, updatedUseCaseCode.trim() + '\n', 'utf8');

// 6. Fix Controller to route GET to UseCase
const controllerPath = path.join(basePath, 'src/modules/preferences/presentation/preferences.controller.ts');
let controllerContent = fs.readFileSync(controllerPath, 'utf8');
controllerContent = controllerContent.replace(
  '// Direct repository read for queries\n    return this.repo.findByUserId(userId);',
  'return this.getPreferences.execute(userId);'
);
fs.writeFileSync(controllerPath, controllerContent);

// 7. Update Module
const modulePath = path.join(basePath, 'src/modules/preferences/preferences.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');
if (!moduleContent.includes('PREFERENCE_CACHE')) {
  moduleContent = moduleContent.replace(
    "import { Module } from '@nestjs/common';",
    "import { Module } from '@nestjs/common';\nimport { PREFERENCE_CACHE } from './infrastructure/cache/preference.cache.interface';\nimport { MemoryPreferenceCache } from './infrastructure/cache/memory-preference.cache';\nimport { PreferenceMetricsService } from './infrastructure/observability/preference.metrics.service';\nimport { PreferenceHealthIndicator } from './infrastructure/observability/preference.health.indicator';"
  );
  moduleContent = moduleContent.replace(
    "providers: [",
    "providers: [\n    { provide: PREFERENCE_CACHE, useClass: MemoryPreferenceCache },\n    PreferenceMetricsService,\n    PreferenceHealthIndicator,"
  );
  fs.writeFileSync(modulePath, moduleContent);
}

console.log('Successfully scaffolded Preferences Observability & Caching.');
