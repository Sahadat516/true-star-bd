import { OperationsProfile } from './OperationsProfile';
import { WorkspaceConfiguration } from './WorkspaceConfiguration';
import { OperationsMetadata } from './OperationsMetadata';
import { OperationsLifecycle } from './OperationsLifecycle';
import { OperationsVersion } from './OperationsVersion';
import { OperationsPolicy } from './OperationsPolicy';

export class OperationsAggregate {
  constructor(
    public readonly profile: OperationsProfile,
    public workspace: WorkspaceConfiguration,
    public metadata: OperationsMetadata,
    public lifecycle: OperationsLifecycle,
    public version: OperationsVersion
  ) {
    OperationsPolicy.validateWorkspace(this.workspace);
  }

  updateWorkspace(newWorkspace: WorkspaceConfiguration) {
    OperationsPolicy.validateWorkspace(newWorkspace);
    this.workspace = newWorkspace;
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