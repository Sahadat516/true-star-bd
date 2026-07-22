import { CatalogProfile } from './CatalogProfile';
import { CatalogMetadata } from './CatalogMetadata';
import { CatalogConfiguration } from './CatalogConfiguration';
import { CatalogLifecycle } from './CatalogLifecycle';
import { CatalogVersion } from './CatalogVersion';
import { CatalogValidationService } from './CatalogValidationService';

export class CatalogAggregate {
  constructor(
    public readonly profile: CatalogProfile,
    public metadata: CatalogMetadata,
    public config: CatalogConfiguration,
    public lifecycle: CatalogLifecycle,
    public version: CatalogVersion
  ) {
    CatalogValidationService.validate(this.config);
  }

  updateConfiguration(newConfig: CatalogConfiguration) {
    CatalogValidationService.validate(newConfig);
    this.config = newConfig;
    this.version.increment();
  }

  updateMetadata(newMetadata: CatalogMetadata) {
    this.metadata = newMetadata;
    this.version.increment();
  }

  activate() {
    this.lifecycle.activate();
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n