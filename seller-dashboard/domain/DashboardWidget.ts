import { WidgetId } from './ValueObjects';
export class DashboardWidget {
  constructor(
    public readonly id: WidgetId,
    public type: string,
    public isPinned: boolean = false,
    public isFavorite: boolean = false,
    public positionX: number,
    public positionY: number,
    public width: number,
    public height: number,
    public config: Record<string, any> = {}
  ) {}
}\n