import { CategoryPlatformId } from './ValueObjects';
import { CategoryGovernance } from './CategoryGovernance';
import { CategoryAdministration } from './CategoryAdministration';
import { CategoryLifecycle } from './CategoryLifecycle';
import { CategoryVersion } from './CategoryVersion';
import { CategoryValidationService } from './CategoryValidationService';

export class CategoryPlatformAggregate {
  constructor(
    public readonly id: CategoryPlatformId,
    public readonly categoryId: string,
    public governance: CategoryGovernance,
    public administration: CategoryAdministration,
    public lifecycle: CategoryLifecycle,
    public version: CategoryVersion
  ) {
    CategoryValidationService.validate(this.governance, this.administration);
  }

  updateGovernance(newGovernance: CategoryGovernance) {
    CategoryValidationService.validate(newGovernance, this.administration);
    this.governance = newGovernance;
    this.version.increment();
  }

  updateAdministration(newAdmin: CategoryAdministration) {
    CategoryValidationService.validate(this.governance, newAdmin);
    this.administration = newAdmin;
    this.version.increment();
  }

  publish() {
    this.lifecycle.publish();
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