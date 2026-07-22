import { OperationsAggregate } from '../domain/OperationsAggregate';
import { OperationsRepository } from '../repository/OperationsRepository';
import { OperationsProfile } from '../domain/OperationsProfile';
import { WorkspaceConfiguration } from '../domain/WorkspaceConfiguration';
import { DashboardConfiguration } from '../domain/DashboardConfiguration';
import { OperationsMetadata } from '../domain/OperationsMetadata';
import { OperationsLifecycle } from '../domain/OperationsLifecycle';
import { OperationsVersion } from '../domain/OperationsVersion';
import { OperationsPolicy } from '../domain/OperationsPolicy';
import { OperationsId, SellerReference, WorkspaceId, DashboardId } from '../domain/ValueObjects';
import { OperationsProfileCreated, OperationsProfileUpdated, WorkspaceConfigured, OperationsArchived, OperationsRestored } from '../domain/OperationsEvents';

export class OperationsApplication {
  constructor(private readonly repository: OperationsRepository) {}

  async createOperationsProfile(sellerId: string): Promise<OperationsAggregate> {
    const existing = await this.repository.countBySellerId(sellerId);
    OperationsPolicy.validateOneProfilePerSeller(existing);

    const profile = new OperationsProfile(new OperationsId('ops-' + Date.now()), new SellerReference(sellerId));
    
    const dashboard = new DashboardConfiguration(new DashboardId('dash-1'), 'Default Dashboard', []);
    const workspace = new WorkspaceConfiguration(new WorkspaceId('ws-1'), 'Main Workspace', dashboard);
    
    const aggregate = new OperationsAggregate(
      profile, workspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion()
    );

    await this.repository.save(aggregate);
    // emit OperationsProfileCreated
    return aggregate;
  }

  async updateOperationsProfile(operationsId: string, workspace: WorkspaceConfiguration): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.updateWorkspace(workspace);
    await this.repository.save(aggregate);
    // emit OperationsProfileUpdated
    // emit WorkspaceConfigured
  }

  async getOperationsProfile(operationsId: string): Promise<OperationsAggregate | null> {
    return await this.repository.findById(operationsId);
  }

  async archiveOperationsProfile(operationsId: string): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit OperationsArchived
  }

  async restoreOperationsProfile(operationsId: string): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit OperationsRestored
  }

  async validateOperationsProfile(operationsId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) return false;
    try {
      OperationsPolicy.validateWorkspace(aggregate.workspace);
      return true;
    } catch {
      return false;
    }
  }
}\n