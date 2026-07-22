import { WidgetReference } from './ValueObjects';
export class WidgetConfiguration {
  constructor(
    public readonly reference: WidgetReference,
    public positionX: number,
    public positionY: number,
    public width: number,
    public height: number,
    public properties: Record<string, any> = {}
  ) {}
}\n