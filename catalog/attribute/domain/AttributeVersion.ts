import { AttributeVersionId } from './ValueObjects';
export class AttributeVersion {
  constructor(public version: AttributeVersionId = new AttributeVersionId(1)) {}
  increment() { this.version = new AttributeVersionId(this.version.value + 1); }
}\n