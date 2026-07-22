import { TaxonomyDefinition } from './TaxonomyDefinition';
import { TaxonomyLifecycle } from './TaxonomyLifecycle';
import { TaxonomyVersion } from './TaxonomyVersion';
import { TaxonomyValidationService } from './TaxonomyValidationService';

export class TaxonomyAggregate {
  constructor(
    public readonly definition: TaxonomyDefinition,
    public lifecycle: TaxonomyLifecycle,
    public version: TaxonomyVersion
  ) {
    TaxonomyValidationService.validate(this.definition);
  }

  updateDefinition(newDefinition: TaxonomyDefinition) {
    TaxonomyValidationService.validate(newDefinition);
    
    // Copy immutable ID
    if (this.definition.id.value !== newDefinition.id.value) {
      throw new Error("Taxonomy ID is immutable");
    }
    
    // In a real CQRS system we would compute diffs and emit Specific events (TemplateUpdated, RuleAdded).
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