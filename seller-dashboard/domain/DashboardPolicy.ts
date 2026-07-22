import { DuplicateWidget, DashboardAlreadyExists, InvalidLayout, LayoutCorrupted } from './DashboardErrors';
import { DashboardLayout } from './DashboardLayout';

export class DashboardPolicy {
  static validateOneDashboardPerSeller(existingCount: number) {
    if (existingCount > 0) {
      throw new DashboardAlreadyExists('Seller already has a dashboard.');
    }
  }

  static validateLayoutIntegrity(layout: DashboardLayout) {
    if (!layout.sections) {
      throw new LayoutCorrupted('Layout must contain sections.');
    }
    
    const widgetIds = new Set<string>();
    for (const section of layout.sections) {
      if (section.orderIndex < 0) {
        throw new InvalidLayout('Section order index cannot be negative.');
      }
      for (const widget of section.widgets) {
        if (widgetIds.has(widget.id.value)) {
          throw new DuplicateWidget(`Duplicate widget detected: ${widget.id.value}`);
        }
        widgetIds.add(widget.id.value);
        if (widget.width <= 0 || widget.height <= 0) {
            throw new InvalidLayout(`Widget ${widget.id.value} has invalid dimensions.`);
        }
      }
    }
  }
}\n