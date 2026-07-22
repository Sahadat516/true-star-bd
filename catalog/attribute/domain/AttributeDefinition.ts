import { AttributeId, AttributeCode, AttributeType } from './ValueObjects';

export class AttributeDefinition {
  constructor(
    public readonly id: AttributeId,
    public readonly code: AttributeCode,
    public name: string,
    public type: AttributeType,
    public description: string = ''
  ) {}
}\n