import { StructuredDataId } from './ValueObjects';
import { InvalidStructuredData } from './SeoErrors';

export class StructuredDataProfile {
  constructor(
    public readonly id: StructuredDataId,
    public schemaType: string = 'CollectionPage',
    public payload: Record<string, any> = {}
  ) {}

  static validate(profile: StructuredDataProfile) {
    if (!profile.schemaType) {
      throw new InvalidStructuredData('Schema type is required for structured data.');
    }
  }
}\n