import { DashboardAggregate } from '../domain/DashboardAggregate';
import { DashboardRepository } from '../repository/DashboardRepository';
import { DashboardProfile } from '../domain/DashboardProfile';
import { DashboardLayout } from '../domain/DashboardLayout';
import { DashboardSection } from '../domain/DashboardSection';
import { DashboardWidget } from '../domain/DashboardWidget';
import { DashboardMetadata } from '../domain/DashboardMetadata';
import { DashboardLifecycle } from '../domain/DashboardLifecycle';
import { DashboardVersion } from '../domain/DashboardVersion';
import { DashboardPolicy } from '../domain/DashboardPolicy';
import { DashboardId, SellerReference, LayoutId, SectionId, WidgetId } from '../domain/ValueObjects';
import { DashboardCreated, DashboardUpdated, DashboardArchived, DashboardRestored } from '../domain/DashboardEvents';

export class DashboardApplication {
  constructor(private readonly repository: DashboardRepository) {}

  async createDashboard(sellerId: string): Promise<DashboardAggregate> {
    const existing = await this.repository.countBySellerId(sellerId);
    DashboardPolicy.validateOneDashboardPerSeller(existing);

    const profile = new DashboardProfile(new DashboardId('dash-' + Date.now()), new SellerReference(sellerId));
    
    // Default Layout
    const widget1 = new DashboardWidget(new WidgetId('wid-1'), 'summary_stats', true, false, 0, 0, 4, 2);
    const section1 = new DashboardSection(new SectionId('sec-1'), 'Top metrics', [widget1], 0);
    const layout = new DashboardLayout(new LayoutId('lay-1'), [section1]);
    
    const aggregate = new DashboardAggregate(
      profile, layout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion()
    );

    await this.repository.save(aggregate);
    // emit DashboardCreated
    return aggregate;
  }

  async updateDashboard(dashboardId: string, layout: DashboardLayout): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.updateLayout(layout);
    await this.repository.save(aggregate);
    // emit DashboardUpdated
  }

  async getDashboard(dashboardId: string): Promise<DashboardAggregate | null> {
    return await this.repository.findById(dashboardId);
  }

  async archiveDashboard(dashboardId: string): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit DashboardArchived
  }

  async restoreDashboard(dashboardId: string): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit DashboardRestored
  }

  async validateDashboard(dashboardId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) return false;
    try {
      DashboardPolicy.validateLayoutIntegrity(aggregate.layout);
      return true;
    } catch {
      return false;
    }
  }
}\n