import { CategoryPlatformAggregate } from '../../catalog/category-platform/domain/CategoryPlatformAggregate';
import { CategoryGovernance } from '../../catalog/category-platform/domain/CategoryGovernance';
import { CategoryAdministration } from '../../catalog/category-platform/domain/CategoryAdministration';
import { CategoryLifecycle } from '../../catalog/category-platform/domain/CategoryLifecycle';
import { CategoryVersion } from '../../catalog/category-platform/domain/CategoryVersion';
import { CategoryPlatformId, GovernanceId, AdministrationId, ApprovalState } from '../../catalog/category-platform/domain/ValueObjects';
import { CategoryGovernanceViolation, InvalidPublicationState } from '../../catalog/category-platform/domain/CategoryPlatformErrors';

describe('CategoryPlatformAggregate', () => {
  it('should reject publish if not approved', () => {
    const gov = new CategoryGovernance(new GovernanceId('g1'), false, true, ['user1']);
    const admin = new CategoryAdministration(new AdministrationId('a1'), 'owner1');
    const lifecycle = new CategoryLifecycle();
    lifecycle.approvalState = ApprovalState.PENDING; // Still pending

    const aggregate = new CategoryPlatformAggregate(new CategoryPlatformId('1'), 'cat1', gov, admin, lifecycle, new CategoryVersion());
    
    expect(() => {
      aggregate.publish();
    }).toThrow(InvalidPublicationState);
  });

  it('should enforce governance policies (approver missing)', () => {
    const gov = new CategoryGovernance(new GovernanceId('g1'), false, true, []); // requires approval but no approvers
    const admin = new CategoryAdministration(new AdministrationId('a1'), 'owner1');
    
    expect(() => {
      new CategoryPlatformAggregate(new CategoryPlatformId('1'), 'cat1', gov, admin, new CategoryLifecycle(), new CategoryVersion());
    }).toThrow(CategoryGovernanceViolation);
  });
});\n