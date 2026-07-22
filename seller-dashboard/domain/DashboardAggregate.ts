import { DashboardProfile } from './DashboardProfile';
import { DashboardLayout } from './DashboardLayout';
import { DashboardMetadata } from './DashboardMetadata';
import { DashboardLifecycle } from './DashboardLifecycle';
import { DashboardVersion } from './DashboardVersion';
import { DashboardValidationService } from './DashboardValidationService';

export class DashboardAggregate {
  constructor(
    public readonly profile: DashboardProfile,
    public layout: DashboardLayout,
    public metadata: DashboardMetadata,
    public lifecycle: DashboardLifecycle,
    public version: DashboardVersion
  ) {
    DashboardValidationService.validate(this.layout);
  }

  updateLayout(newLayout: DashboardLayout) {
    DashboardValidationService.validate(newLayout);
    this.layout = newLayout;
    this.metadata.lastUpdated = new Date();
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