export enum ValidationStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class ValidationLifecycle {
  constructor(public status: ValidationStatus = ValidationStatus.ACTIVE) {}
  archive() { this.status = ValidationStatus.ARCHIVED; }
  restore() { this.status = ValidationStatus.DRAFT; }
}\n