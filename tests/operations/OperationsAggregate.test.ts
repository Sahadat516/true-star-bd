import { OperationsAggregate } from '../../seller-operations/domain/OperationsAggregate';
import { OperationsProfile } from '../../seller-operations/domain/OperationsProfile';
import { WorkspaceConfiguration } from '../../seller-operations/domain/WorkspaceConfiguration';
import { DashboardConfiguration } from '../../seller-operations/domain/DashboardConfiguration';
import { WidgetConfiguration } from '../../seller-operations/domain/WidgetConfiguration';
import { OperationsMetadata } from '../../seller-operations/domain/OperationsMetadata';
import { OperationsLifecycle } from '../../seller-operations/domain/OperationsLifecycle';
import { OperationsVersion } from '../../seller-operations/domain/OperationsVersion';
import { OperationsId, SellerReference, WorkspaceId, DashboardId, WidgetReference } from '../../seller-operations/domain/ValueObjects';
import { InvalidDashboardConfiguration, WorkspaceCorrupted } from '../../seller-operations/domain/OperationsErrors';

describe('OperationsAggregate', () => {
  it('should validate workspace configuration on creation', () => {
    const profile = new OperationsProfile(new OperationsId('1'), new SellerReference('sel1'));
    
    // Invalid empty name
    const dash = new DashboardConfiguration(new DashboardId('d1'), 'Dash');
    const invalidWorkspace = new WorkspaceConfiguration(new WorkspaceId('ws1'), '', dash);
    
    expect(() => {
      new OperationsAggregate(profile, invalidWorkspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion());
    }).toThrow(WorkspaceCorrupted);
  });

  it('should prevent duplicate widgets in dashboard', () => {
    const profile = new OperationsProfile(new OperationsId('1'), new SellerReference('sel1'));
    
    const widget1 = new WidgetConfiguration(new WidgetReference('w1'), 0, 0, 1, 1);
    const widget2 = new WidgetConfiguration(new WidgetReference('w1'), 1, 1, 1, 1); // Duplicate ref
    
    const dash = new DashboardConfiguration(new DashboardId('d1'), 'Dash', [widget1, widget2]);
    const workspace = new WorkspaceConfiguration(new WorkspaceId('ws1'), 'Valid Name', dash);
    
    expect(() => {
      new OperationsAggregate(profile, workspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion());
    }).toThrow(InvalidDashboardConfiguration);
  });
});\n