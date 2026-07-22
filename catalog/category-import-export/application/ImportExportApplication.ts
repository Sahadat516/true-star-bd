import { ImportExportAggregate } from '../domain/ImportExportAggregate';
import { ImportExportRepository } from '../repository/ImportExportRepository';
import { ImportJob } from '../domain/ImportJob';
import { ExportJob } from '../domain/ExportJob';
import { ValidationReport } from '../domain/ValidationReport';
import { JobLifecycle } from '../domain/JobLifecycle';
import { JobVersion } from '../domain/JobVersion';
import { JobId, JobType, ValidationReportId } from '../domain/ValueObjects';
import { ImportJobCreated, ExportJobCreated, JobStarted, JobCancelled, ValidationCompleted } from '../domain/ImportExportEvents';

export class ImportExportApplication {
  constructor(private readonly repository: ImportExportRepository) {}

  async createImportJob(details: ImportJob): Promise<ImportExportAggregate> {
    const aggregate = new ImportExportAggregate(
      new JobId('imp-' + Date.now()),
      JobType.IMPORT,
      details,
      null,
      new JobLifecycle(),
      new JobVersion()
    );
    await this.repository.save(aggregate);
    // emit ImportJobCreated
    return aggregate;
  }

  async createExportJob(details: ExportJob): Promise<ImportExportAggregate> {
    const aggregate = new ImportExportAggregate(
      new JobId('exp-' + Date.now()),
      JobType.EXPORT,
      details,
      null,
      new JobLifecycle(),
      new JobVersion()
    );
    await this.repository.save(aggregate);
    // emit ExportJobCreated
    return aggregate;
  }

  async validateJob(jobId: string, isValid: boolean): Promise<void> {
    const aggregate = await this.repository.findById(jobId);
    if (!aggregate) throw new Error("Job not found");

    // Simulated report generation from external parser validations
    const report = new ValidationReport(new ValidationReportId('vr-' + Date.now()), isValid, []);
    aggregate.validateJob(report);
    
    await this.repository.save(aggregate);
    // emit ValidationCompleted
  }

  async startJob(jobId: string): Promise<void> {
    const aggregate = await this.repository.findById(jobId);
    if (!aggregate) throw new Error("Job not found");

    aggregate.start();
    await this.repository.save(aggregate);
    // emit JobStarted
  }

  async cancelJob(jobId: string): Promise<void> {
    const aggregate = await this.repository.findById(jobId);
    if (!aggregate) throw new Error("Job not found");

    aggregate.cancel();
    await this.repository.save(aggregate);
    // emit JobCancelled
  }

  async archiveJob(jobId: string): Promise<void> {
    const aggregate = await this.repository.findById(jobId);
    if (!aggregate) throw new Error("Job not found");

    aggregate.archive();
    await this.repository.save(aggregate);
  }

  async getJob(jobId: string): Promise<ImportExportAggregate | null> {
    return await this.repository.findById(jobId);
  }
}\n