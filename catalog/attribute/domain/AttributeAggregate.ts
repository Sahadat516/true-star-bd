import { AttributeDefinition } from './AttributeDefinition';
import { AttributeMetadata } from './AttributeMetadata';
import { AttributeConfiguration } from './AttributeConfiguration';
import { AttributeLifecycle } from './AttributeLifecycle';
import { AttributeVersion } from './AttributeVersion';
import { AttributeValidationService } from './AttributeValidationService';

export class AttributeAggregate {
  constructor(
    public readonly definition: AttributeDefinition,
    public metadata: AttributeMetadata,
    public config: AttributeConfiguration,
    public lifecycle: AttributeLifecycle,
    public version: AttributeVersion
  ) {
    AttributeValidationService.validate(this.definition, this.config);
  }

  updateConfiguration(newConfig: AttributeConfiguration) {
    AttributeValidationService.validate(this.definition, newConfig);
    this.config = newConfig;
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