import { NotificationVersionId } from './ValueObjects';
export class Version {
  constructor(public version: NotificationVersionId = new NotificationVersionId(1)) {}
  increment() { this.version = new NotificationVersionId(this.version.value + 1); }
}\n