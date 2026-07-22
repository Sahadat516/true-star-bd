import { JobStatus } from './ValueObjects';
import { LifecycleViolation } from './ImportExportErrors';

export class JobLifecycle {
  constructor(public status: JobStatus = JobStatus.DRAFT) {}

  queue() {
    if (this.status !== JobStatus.DRAFT) throw new LifecycleViolation("Only Draft jobs can be queued.");
    this.status = JobStatus.QUEUED;
  }
  
  validate() {
    if (this.status !== JobStatus.QUEUED) throw new LifecycleViolation("Job must be queued before validating.");
    this.status = JobStatus.VALIDATING;
  }

  markValidated() {
    if (this.status !== JobStatus.VALIDATING) throw new LifecycleViolation("Job must be validating to be marked validated.");
    this.status = JobStatus.VALIDATED;
  }

  start() {
    if (this.status !== JobStatus.VALIDATED && this.status !== JobStatus.QUEUED) {
      throw new LifecycleViolation("Job must be validated or queued to start.");
    }
    this.status = JobStatus.RUNNING;
  }

  complete() {
    if (this.status !== JobStatus.RUNNING) throw new LifecycleViolation("Job must be running to complete.");
    this.status = JobStatus.COMPLETED;
  }

  fail() {
    if (this.status === JobStatus.COMPLETED || this.status === JobStatus.CANCELLED) {
      throw new LifecycleViolation("Cannot fail a completed or cancelled job.");
    }
    this.status = JobStatus.FAILED;
  }

  cancel() {
    if (this.status === JobStatus.COMPLETED || this.status === JobStatus.FAILED) {
      throw new LifecycleViolation("Cannot cancel a finished job.");
    }
    this.status = JobStatus.CANCELLED;
  }
}\n