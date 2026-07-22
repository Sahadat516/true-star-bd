import { MappingProfile } from './MappingProfile';
import { JobBatch } from './JobBatch';
export class ImportJob {
  constructor(
    public sourceUri: string,
    public mappingProfile: MappingProfile,
    public isDryRun: boolean = false,
    public batchInfo: JobBatch | null = null
  ) {}
}\n