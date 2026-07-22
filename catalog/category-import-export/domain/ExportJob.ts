import { MappingProfile } from './MappingProfile';
import { JobBatch } from './JobBatch';
export class ExportJob {
  constructor(
    public destinationUri: string,
    public mappingProfile: MappingProfile,
    public filters: Record<string, any> = {},
    public batchInfo: JobBatch | null = null
  ) {}
}\n