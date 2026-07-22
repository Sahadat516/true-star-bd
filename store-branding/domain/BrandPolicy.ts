import { BrandPalette, BrandAsset, BrandTypography } from './ValueObjects';
import { BrandValidationFailed, InvalidBrandAsset } from './BrandErrors';

export class BrandPolicy {
  public validatePalette(palette: BrandPalette): void {
    const hexRegex = /^#([0-9A-F]{3}){1,2}$/i;
    if (!hexRegex.test(palette.primaryColor)) throw new BrandValidationFailed('Primary color must be a valid hex code.');
    if (!hexRegex.test(palette.secondaryColor)) throw new BrandValidationFailed('Secondary color must be a valid hex code.');
    if (!hexRegex.test(palette.accentColor)) throw new BrandValidationFailed('Accent color must be a valid hex code.');
  }

  public validateAssetReference(asset: BrandAsset): void {
    if (!asset.storageReference) throw new InvalidBrandAsset('Storage reference cannot be empty.');
  }

  public validateTypography(typography: BrandTypography): void {
    if (!typography.primaryFont) throw new BrandValidationFailed('Primary font must be specified.');
  }
}
