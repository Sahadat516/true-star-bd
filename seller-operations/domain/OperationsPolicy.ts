import { DuplicateWorkspace, OperationsProfileAlreadyExists, InvalidDashboardConfiguration, WorkspaceCorrupted } from './OperationsErrors';
import { WorkspaceConfiguration } from './WorkspaceConfiguration';

export class OperationsPolicy {
  static validateOneProfilePerSeller(existingCount: number) {
    if (existingCount > 0) {
      throw new OperationsProfileAlreadyExists('Seller already has an operations profile.');
    }
  }

  static validateWorkspace(workspace: WorkspaceConfiguration) {
    if (!workspace.name || workspace.name.trim() === '') {
      throw new WorkspaceCorrupted('Workspace name cannot be empty.');
    }
    if (!workspace.dashboard) {
      throw new InvalidDashboardConfiguration('Workspace must have a dashboard configuration.');
    }
    const widgetNames = new Set<string>();
    workspace.dashboard.widgets.forEach(w => {
      if (widgetNames.has(w.reference.value)) {
        throw new InvalidDashboardConfiguration(`Duplicate widget reference: ${w.reference.value}`);
      }
      widgetNames.add(w.reference.value);
    });
  }
}\n