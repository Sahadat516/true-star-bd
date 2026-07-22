import { DashboardAggregate } from '../../seller-dashboard/domain/DashboardAggregate';
import { DashboardProfile } from '../../seller-dashboard/domain/DashboardProfile';
import { DashboardLayout } from '../../seller-dashboard/domain/DashboardLayout';
import { DashboardSection } from '../../seller-dashboard/domain/DashboardSection';
import { DashboardWidget } from '../../seller-dashboard/domain/DashboardWidget';
import { DashboardMetadata } from '../../seller-dashboard/domain/DashboardMetadata';
import { DashboardLifecycle } from '../../seller-dashboard/domain/DashboardLifecycle';
import { DashboardVersion } from '../../seller-dashboard/domain/DashboardVersion';
import { DashboardId, SellerReference, LayoutId, SectionId, WidgetId } from '../../seller-dashboard/domain/ValueObjects';
import { DuplicateWidget, InvalidLayout } from '../../seller-dashboard/domain/DashboardErrors';

describe('DashboardAggregate', () => {
  it('should validate layout configuration on creation', () => {
    const profile = new DashboardProfile(new DashboardId('1'), new SellerReference('sel1'));
    
    // Invalid widget dimensions
    const widget1 = new DashboardWidget(new WidgetId('w1'), 'stat', false, false, 0, 0, -1, 0); 
    const section1 = new DashboardSection(new SectionId('s1'), 'Sec', [widget1]);
    const invalidLayout = new DashboardLayout(new LayoutId('l1'), [section1]);
    
    expect(() => {
      new DashboardAggregate(profile, invalidLayout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion());
    }).toThrow(InvalidLayout);
  });

  it('should prevent duplicate widgets across sections', () => {
    const profile = new DashboardProfile(new DashboardId('1'), new SellerReference('sel1'));
    
    const widget1 = new DashboardWidget(new WidgetId('w1'), 'stat', false, false, 0, 0, 1, 1);
    const widget2 = new DashboardWidget(new WidgetId('w1'), 'graph', false, false, 1, 1, 1, 1); // Duplicate ref
    
    const section1 = new DashboardSection(new SectionId('s1'), 'Sec1', [widget1]);
    const section2 = new DashboardSection(new SectionId('s2'), 'Sec2', [widget2]);
    const layout = new DashboardLayout(new LayoutId('l1'), [section1, section2]);
    
    expect(() => {
      new DashboardAggregate(profile, layout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion());
    }).toThrow(DuplicateWidget);
  });
});\n