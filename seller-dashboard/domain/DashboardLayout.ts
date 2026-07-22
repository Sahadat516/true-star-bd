import { LayoutId } from './ValueObjects';
import { DashboardSection } from './DashboardSection';
export class DashboardLayout {
  public quickActions: string[] = [];
  public futureDragDropLayout: boolean = true;
  public futureWidgetMarketplace: string[] = [];
  public futureAIWidgets: boolean = false;
  public futureTeamDashboard: boolean = false;

  constructor(
    public readonly id: LayoutId,
    public sections: DashboardSection[] = []
  ) {}
}\n