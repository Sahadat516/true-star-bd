import { ImportJob } from './ImportJob';
import { InvalidMappingProfile } from './ImportExportErrors';

export class ImportPolicy {
  static validate(job: ImportJob) {
    if (!job.mappingProfile || job.mappingProfile.fields.length === 0) {
      throw new InvalidMappingProfile("Import job requires at least one field mapping.");
    }
    const targetFields = new Set();
    for (const f of job.mappingProfile.fields) {
      if (targetFields.has(f.targetField)) {
        throw new InvalidMappingProfile(`Duplicate target field mapping detected: ${f.targetField}`);
      }
      targetFields.add(f.targetField);
    }
  }
}\n