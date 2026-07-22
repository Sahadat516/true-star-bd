import { BusinessVersion } from './ValueObjects';
import { BusinessProfile } from './BusinessEntities';

export class BusinessHistory {
  constructor(
    public readonly id: string,
    public readonly businessId: string,
    public readonly version: BusinessVersion,
    public readonly previousProfile: BusinessProfile | null,
    public readonly newProfile: BusinessProfile,
    public readonly actor: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
