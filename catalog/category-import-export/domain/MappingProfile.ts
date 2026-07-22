import { MappingProfileId } from './ValueObjects';
import { FieldMapping } from './FieldMapping';

export class MappingProfile {
  constructor(
    public readonly id: MappingProfileId,
    public name: string,
    public fields: FieldMapping[] = []
  ) {}
}\n