import { DashboardId } from './ValueObjects';
import { WidgetConfiguration } from './WidgetConfiguration';
export class DashboardConfiguration {
  constructor(
    public readonly id: DashboardId,
    public name: string,
    public widgets: WidgetConfiguration[] = []
  ) {}
}\n