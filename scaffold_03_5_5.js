const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Integration Events
createFile('src/modules/localization/application/events/localization-integration.events.ts', `
export interface IntegrationEventMetadata {
  correlationId: string;
  traceId?: string;
  timestamp: string;
}

export abstract class BaseLocalizationIntegrationEvent {
  public readonly eventId: string;
  public readonly eventVersion = '1.0';
  constructor(public readonly aggregateId: string, public readonly metadata: IntegrationEventMetadata) {
    this.eventId = require('crypto').randomUUID();
  }
}

export class UserLocalizationCreatedIntegrationEvent extends BaseLocalizationIntegrationEvent {}

export class UserLocalizationUpdatedIntegrationEvent extends BaseLocalizationIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    public readonly payload: any,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}

export class UserLocalizationResetIntegrationEvent extends BaseLocalizationIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}
`);

// 2. Cache Abstraction
createFile('src/modules/localization/infrastructure/cache/localization.cache.interface.ts', `
import { Localization } from '@prisma/client';

export interface ILocalizationCache {
  get(userId: string): Promise<Localization | null>;
  set(userId: string, data: Localization, ttlSeconds?: number): Promise<void>;
  invalidate(userId: string): Promise<void>;
}

export const LOCALIZATION_CACHE = 'LOCALIZATION_CACHE';
`);

createFile('src/modules/localization/infrastructure/cache/memory-localization.cache.ts', `
import { Injectable, Logger } from '@nestjs/common';
import { ILocalizationCache } from './localization.cache.interface';
import { Localization } from '@prisma/client';

@Injectable()
export class MemoryLocalizationCache implements ILocalizationCache {
  private cache = new Map<string, { data: Localization, expiresAt: number }>();
  private readonly logger = new Logger(MemoryLocalizationCache.name);

  async get(userId: string): Promise<Localization | null> {
    const hit = this.cache.get(userId);
    if (!hit) return null;
    if (Date.now() > hit.expiresAt) {
      this.cache.delete(userId);
      return null;
    }
    return hit.data;
  }

  async set(userId: string, data: Localization, ttlSeconds = 300): Promise<void> {
    this.cache.set(userId, { data, expiresAt: Date.now() + (ttlSeconds * 1000) });
  }

  async invalidate(userId: string): Promise<void> {
    this.cache.delete(userId);
    this.logger.log(\`Localization cache invalidated for user: \${userId}\`);
  }
}
`);

// 3. Metrics & Observability
createFile('src/modules/localization/infrastructure/observability/localization.metrics.service.ts', `
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LocalizationMetricsService {
  private readonly logger = new Logger(LocalizationMetricsService.name);

  recordRead(latencyMs: number, cacheHit: boolean) {
    this.logger.log(JSON.stringify({ event: 'LOCALIZATION_READ', latencyMs, cacheHit }));
  }

  recordWrite(latencyMs: number) {
    this.logger.log(JSON.stringify({ event: 'LOCALIZATION_WRITE', latencyMs }));
  }

  recordValidationFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'LOCALIZATION_VALIDATION_FAILURE', reason }));
  }
  
  recordPolicyFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'LOCALIZATION_POLICY_FAILURE', reason }));
  }
}
`);

createFile('src/modules/localization/infrastructure/observability/localization.health.indicator.ts', `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../../application/repositories/localization.repository.interface';

@Injectable()
export class LocalizationHealthIndicator {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}

  async isHealthy(): Promise<boolean> {
    try {
      await this.repo.exists('00000000-0000-0000-0000-000000000000');
      return true;
    } catch (e) {
      return false;
    }
  }
}
`);

// 4. Update Get Use Case to use Cache and Metrics
const getUseCasePath = path.join(basePath, 'src/modules/localization/application/use-cases/get-locale.use-case.ts');
const getUseCaseContent = `
import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';

@Injectable()
export class GetLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    
    // Try Cache
    const cached = await this.cache.get(userId);
    if (cached) {
      this.metrics.recordRead(Date.now() - start, true);
      return cached;
    }

    // Fetch DB
    const loc = await this.repo.findByUser(userId);
    if (!loc) throw new NotFoundException('Localization not found');

    // Set Cache
    await this.cache.set(userId, loc);
    
    this.metrics.recordRead(Date.now() - start, false);
    return loc;
  }
}
`;
fs.writeFileSync(getUseCasePath, getUseCaseContent.trim() + '\n', 'utf8');

// 5. Update Update Use Case to handle Cache Invalidation, Metrics, Events
const updateUseCasePath = path.join(basePath, 'src/modules/localization/application/use-cases/update-locale.use-case.ts');
const updateUseCaseContent = `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository, UpdateLocalizationPayload } from '../repositories/localization.repository.interface';
import { LocalizationPolicyEngine } from '../policy/localization-policy.engine';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationUpdatedIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class UpdateLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    private readonly policyEngine: LocalizationPolicyEngine,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, payload: UpdateLocalizationPayload, version: number) {
    const start = Date.now();

    try {
      this.policyEngine.validateUpdate(payload);
    } catch (e: any) {
      this.metrics.recordPolicyFailure(e.message);
      throw e;
    }

    const updated = await this.repo.update(userId, payload, version);
    
    // Invalidate Cache
    await this.cache.invalidate(userId);

    // Publish Event
    this.eventEmitter.emit('integration.localization.updated', new UserLocalizationUpdatedIntegrationEvent(
      userId,
      updated.version,
      payload,
      { correlationId: 'system', timestamp: new Date().toISOString() } // Correlation ID normally comes from context
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
`;
fs.writeFileSync(updateUseCasePath, updateUseCaseContent.trim() + '\n', 'utf8');

// 6. Update Reset Use Case
const resetUseCasePath = path.join(basePath, 'src/modules/localization/application/use-cases/reset-locale.use-case.ts');
const resetUseCaseContent = `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationResetIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class ResetLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    const updated = await this.repo.reset(userId);
    
    await this.cache.invalidate(userId);
    
    this.eventEmitter.emit('integration.localization.reset', new UserLocalizationResetIntegrationEvent(
      userId,
      updated.version,
      { correlationId: 'system', timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
`;
fs.writeFileSync(resetUseCasePath, resetUseCaseContent.trim() + '\n', 'utf8');

// 7. Update Create Use Case
const createUseCasePath = path.join(basePath, 'src/modules/localization/application/use-cases/create-locale.use-case.ts');
const createUseCaseContent = `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationCreatedIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class CreateLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    const loc = await this.repo.create(userId);
    
    this.eventEmitter.emit('integration.localization.created', new UserLocalizationCreatedIntegrationEvent(
      userId,
      { correlationId: 'system', timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return loc;
  }
}
`;
fs.writeFileSync(createUseCasePath, createUseCaseContent.trim() + '\n', 'utf8');

// 8. Update Module
const modulePath = path.join(basePath, 'src', 'modules', 'localization', 'localization.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');

if (!moduleContent.includes('LOCALIZATION_CACHE')) {
  moduleContent = moduleContent.replace(
    'import { Module } from \'@nestjs/common\';',
    'import { Module } from \'@nestjs/common\';\nimport { LOCALIZATION_CACHE } from \'./infrastructure/cache/localization.cache.interface\';\nimport { MemoryLocalizationCache } from \'./infrastructure/cache/memory-localization.cache\';\nimport { LocalizationMetricsService } from \'./infrastructure/observability/localization.metrics.service\';\nimport { LocalizationHealthIndicator } from \'./infrastructure/observability/localization.health.indicator\';'
  );
  moduleContent = moduleContent.replace(
    'providers: [',
    'providers: [\n    { provide: LOCALIZATION_CACHE, useClass: MemoryLocalizationCache },\n    LocalizationMetricsService,\n    LocalizationHealthIndicator,'
  );
  fs.writeFileSync(modulePath, moduleContent);
}

// 9. Documentation
createFile('docs/USER_LOCALIZATION_OBSERVABILITY.md', `
# Localization Events & Observability (Sprint 03.5.5)

## Architecture
The Localization Operational layer wraps the application Use Cases to provide seamless caching and metrics telemetry without polluting business or persistence logic.

### 1. Caching (Read-Through, Write-Around)
* \`GetLocale\`: Injects \`ILocalizationCache\`. Automatically sets cache upon DB miss.
* \`UpdateLocale\` / \`ResetLocale\`: Synchronously invalidates the cache after a successful \`IlocalizationRepository\` transaction block, preventing dirty edge-reads.
* Provider agnostic: Currently mapped to \`MemoryLocalizationCache\`. Can easily be hot-swapped for Redis.

### 2. Event Sourcing & CQRS Foundation
* All writes (\`create\`, \`update\`, \`reset\`) publish versioned integration events to the \`EventEmitter2\` bus (\`integration.localization.*\`).
* Payloads include standard UUID \`eventId\`, \`aggregateId\`, \`aggregateVersion\`, and \`correlationId\` tracing.

### 3. Observability
* \`LocalizationMetricsService\` emits highly structured JSON logs for Datadog/Prometheus (e.g. \`LOCALIZATION_POLICY_FAILURE\`, \`LOCALIZATION_READ\`, \`LOCALIZATION_WRITE\`).
* \`LocalizationHealthIndicator\` executes a 0-byte ping against the Postgres aggregate index.
`);

console.log('Successfully scaffolded Localization Observability & Events (03.5.5).');
