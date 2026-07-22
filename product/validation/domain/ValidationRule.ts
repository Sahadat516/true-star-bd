import { RuleId, SeverityLevel } from './ValueObjects';
import { InvalidRuleConfiguration } from './ValidationErrors';

export class ValidationRule {
  constructor(
    public readonly id: RuleId,
    public name: string,
    public fieldPath: string,
    public condition: string, // e.g. "LENGTH_GREATER_THAN"
    public expectedValue: string | number | boolean,
    public severity: SeverityLevel,
    public dependencies: RuleId[] = []
  ) {
    if (!name || !fieldPath) throw new InvalidRuleConfiguration("Rule requires a name and field path.");
  }
}\n