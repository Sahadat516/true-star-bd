import { RuleSetId } from './ValueObjects';
import { ValidationRule } from './ValidationRule';

export class RuleSet {
  constructor(
    public readonly id: RuleSetId,
    public name: string,
    public rules: ValidationRule[]
  ) {}
}\n