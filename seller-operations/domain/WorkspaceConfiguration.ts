import { WorkspaceId } from './ValueObjects';
import { DashboardConfiguration } from './DashboardConfiguration';
export class WorkspaceConfiguration {
  public quickActions: string[] = [];
  public preferences: Record<string, any> = {};
  public futureMultiWorkspace: string[] = [];
  public futureAIAssistant: boolean = false;
  public futureAutomationCenter: string[] = [];

  constructor(
    public readonly id: WorkspaceId,
    public readonly name: string,
    public dashboard: DashboardConfiguration
  ) {}
}\n