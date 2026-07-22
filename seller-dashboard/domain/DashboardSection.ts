import { SectionId } from './ValueObjects';
import { DashboardWidget } from './DashboardWidget';
export class DashboardSection {
  constructor(
    public readonly id: SectionId,
    public name: string,
    public widgets: DashboardWidget[] = [],
    public orderIndex: number = 0
  ) {}
}\n