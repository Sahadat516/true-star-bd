export type BrandId = string;
export type LogoReference = string;
export type BannerReference = string;
export type BrandAssetId = string;
export type PaletteReference = string;
export type TypographyReference = string;

export class BrandPalette {
  constructor(
    public primaryColor: string,
    public secondaryColor: string,
    public accentColor: string
  ) {}
}

export class BrandTypography {
  constructor(
    public primaryFont: string,
    public secondaryFont: string
  ) {}
}

export class BrandAsset {
  constructor(
    public assetId: BrandAssetId,
    public assetType: 'Logo' | 'Banner' | 'Watermark' | 'Badge',
    public storageReference: string
  ) {}
}

export class BrandMetadata {
  constructor(
    public description: string = '',
    public seasonalTheme: string | null = null
  ) {}
}

export class StoreBrandProfile {
  constructor(
    public logo: LogoReference | null = null,
    public banner: BannerReference | null = null,
    public palette: BrandPalette | null = null,
    public typography: BrandTypography | null = null,
    public assets: BrandAsset[] = []
  ) {}
}

export class BrandVersion {
  constructor(
    public readonly versionId: number,
    public readonly changedAt: Date = new Date(),
    public readonly reason: string
  ) {}
}

export enum BrandState {
  Active = 'Active',
  Archived = 'Archived'
}
