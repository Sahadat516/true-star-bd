import { ImportPolicy } from './ImportPolicy';
import { ExportPolicy } from './ExportPolicy';
import { ImportJob } from './ImportJob';
import { ExportJob } from './ExportJob';
import { JobType } from './ValueObjects';

export class ImportExportValidationService {
  static validate(type: JobType, details: ImportJob | ExportJob) {
    if (type === JobType.IMPORT) {
      ImportPolicy.validate(details as ImportJob);
    } else {
      ExportPolicy.validate(details as ExportJob);
    }
  }
}\n