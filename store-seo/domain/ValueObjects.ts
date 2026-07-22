export type SeoId = string;
export type CanonicalReference = string;
export type MetadataReference = string;
export type StructuredDataReference = string;
export type SeoVersionId = number;

export enum SeoState {
  Active = 'Active',
  Archived = 'Archived'
}

export class SeoMetadata {
  constructor(
    public readonly metaTitle: string,
    public readonly metaDescription: string,
    public readonly keywords: string[] = []
  ) {}
}

export class CanonicalUrl {
  constructor(
    public readonly url: CanonicalReference
  ) {}
}

export class StructuredDataProfile {
  constructor(
    public readonly reference: StructuredDataReference,
    public readonly schemaType: string = 'Store'
  ) {}
}

export class RobotsPolicy {
  constructor(
    public readonly index: boolean = true,
    public readonly follow: boolean = true
  ) {}
}

export class OpenGraphProfile {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly imageUrl: string
  ) {}
}

export class TwitterCardProfile {
  constructor(
    public readonly cardType: 'summary' | 'summary_large_image',
    public readonly title: string,
    public readonly description: string,
    public readonly imageUrl: string
  ) {}
}

export class SeoProfile {
  constructor(
    public metadata: SeoMetadata,
    public canonicalUrl: CanonicalUrl,
    public robots: RobotsPolicy = new RobotsPolicy(),
    public openGraph?: OpenGraphProfile,
    public twitterCard?: TwitterCardProfile,
    public structuredData?: StructuredDataProfile
  ) {}
}

export class SeoVersion {
  constructor(
    public readonly versionId: SeoVersionId,
    public readonly changedAt: Date = new Date(),
    public readonly reason: string
  ) {}
}
