import { ImportExportVersionId } from './ValueObjects';
export class JobVersion {
  constructor(public version: ImportExportVersionId = new ImportExportVersionId(1)) {}
  increment() { this.version = new ImportExportVersionId(this.version.value + 1); }
}\n