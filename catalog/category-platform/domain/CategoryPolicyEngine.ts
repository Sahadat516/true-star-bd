import { CategoryGovernance } from './CategoryGovernance';
import { CategoryAdministration } from './CategoryAdministration';
import { CategoryPlatformValidationFailed, CategoryGovernanceViolation } from './CategoryPlatformErrors';

export class CategoryPolicyEngine {
  static validate(governance: CategoryGovernance, admin: CategoryAdministration) {
    if (!admin.ownerId || admin.ownerId.trim() === '') {
      throw new CategoryPlatformValidationFailed('Administration requires an ownerId.');
    }
    
    if (governance.requiresApproval && governance.approvers.length === 0) {
      throw new CategoryGovernanceViolation('Governance that requires approval must have at least one approver assigned.');
    }
  }
}\n