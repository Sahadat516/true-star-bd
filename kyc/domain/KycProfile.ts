import { KycProfileData } from './ValueObjects';
import { KycIdentity } from './KycIdentity';
import { KycNationality } from './KycNationality';
import { KycDocumentReference } from './KycDocumentReference';

export class KycProfile {
  constructor(
    public readonly data: KycProfileData,
    public readonly identities: KycIdentity[] = [],
    public readonly nationalities: KycNationality[] = [],
    public readonly documents: KycDocumentReference[] = []
  ) {}
}
