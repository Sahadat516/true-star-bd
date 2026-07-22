import { ExportJob } from './ExportJob';
import { InvalidMappingProfile } from './ImportExportErrors';

export class ExportPolicy {
  static validate(job: ExportJob) {
    if (!job.mappingProfile || job.mappingProfile.fields.length === 0) {
      throw new InvalidMappingProfile("Export job requires at least one field mapping.");
    }
  }
}\n