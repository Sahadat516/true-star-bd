import { AttributeStatus } from './ValueObjects';

export class AttributeLifecycle {
  constructor(public status: AttributeStatus = AttributeStatus.DRAFT) {}
  activate() { this.status = AttributeStatus.ACTIVE; }
  archive() { this.status = AttributeStatus.ARCHIVED; }
  restore() { this.status = AttributeStatus.DRAFT; }
}\n