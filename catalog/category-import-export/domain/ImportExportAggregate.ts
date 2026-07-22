import { JobId, JobType, JobStatus } from './ValueObjects';
import { ImportJob } from './ImportJob';
import { ExportJob } from './ExportJob';
import { ValidationReport } from './ValidationReport';
import { JobLifecycle } from './JobLifecycle';
import { JobVersion } from './JobVersion';
import { ImportExportValidationService } from './ImportExportValidationService';

export class ImportExportAggregate {
  public futureFeatures: Record<string, boolean> = { csv: true, excel: false, json: false, xml: false, deltaSync: false, scheduledJobs: false };

  constructor(
    public readonly id: JobId,
    public readonly type: JobType,
    public details: ImportJob | ExportJob,
    public validationReport: ValidationReport | null = null,
    public lifecycle: JobLifecycle,
    public version: JobVersion,
    public isDeleted: boolean = false
  ) {
    ImportExportValidationService.validate(this.type, this.details);
  }

  queue() {
    this.lifecycle.queue();
    this.version.increment();
  }

  validateJob(report: ValidationReport) {
    this.lifecycle.validate();
    this.validationReport = report;
    if (report.isValid) {
      this.lifecycle.markValidated();
    } else {
      this.lifecycle.fail();
    }
    this.version.increment();
  }

  start() {
    this.lifecycle.start();
    this.version.increment();
  }

  cancel() {
    this.lifecycle.cancel();
    this.version.increment();
  }

  archive() {
    this.isDeleted = true;
    this.version.increment();
  }

  restore() {
    this.isDeleted = false;
    this.version.increment();
  }
}\n