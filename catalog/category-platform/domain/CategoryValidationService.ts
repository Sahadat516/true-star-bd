import { CategoryPolicyEngine } from './CategoryPolicyEngine';
import { CategoryGovernance } from './CategoryGovernance';
import { CategoryAdministration } from './CategoryAdministration';

export class CategoryValidationService {
  static validate(governance: CategoryGovernance, admin: CategoryAdministration) {
    CategoryPolicyEngine.validate(governance, admin);
  }
}\n