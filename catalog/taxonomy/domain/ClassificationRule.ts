import { ClassificationRuleId } from './ValueObjects';
export class ClassificationRule {
  constructor(
    public readonly id: ClassificationRuleId,
    public condition: string,
    public action: string
  ) {}
}\n