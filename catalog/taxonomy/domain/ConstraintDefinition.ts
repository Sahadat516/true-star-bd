import { ConstraintId } from './ValueObjects';
export class ConstraintDefinition {
  constructor(
    public readonly id: ConstraintId,
    public attributeCode: string,
    public rules: Record<string, any> = {}
  ) {}
}\n