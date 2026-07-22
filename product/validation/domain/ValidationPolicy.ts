import { ValidationRule } from './ValidationRule';
import { RuleDependencyViolation } from './ValidationErrors';

export class ValidationPolicy {
  static validateDependencies(rules: ValidationRule[]) {
    const definedIds = new Set(rules.map(r => r.id.value));
    for (const rule of rules) {
      for (const depId of rule.dependencies) {
        if (!definedIds.has(depId.value)) {
          throw new RuleDependencyViolation(`Rule ${rule.id.value} depends on missing rule ${depId.value}`);
        }
      }
    }
  }
}\n