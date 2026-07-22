import { SeoMetadata, CanonicalUrl } from './ValueObjects';
import { SeoValidationFailed, ReservedMetadataViolation } from './SeoErrors';

export class SeoPolicy {
  public validateMetadata(metadata: SeoMetadata): void {
    if (metadata.metaTitle.length > 60) throw new SeoValidationFailed('Meta title should not exceed 60 characters for optimal rendering.');
    if (metadata.metaDescription.length > 160) throw new SeoValidationFailed('Meta description should not exceed 160 characters.');
    
    const reservedWords = ['projecttitan-system', 'admin'];
    const titleLower = metadata.metaTitle.toLowerCase();
    if (reservedWords.some(word => titleLower.includes(word))) {
      throw new ReservedMetadataViolation();
    }
  }

  public validateCanonical(canonical: CanonicalUrl): void {
    if (!canonical.url.startsWith('https://')) {
      throw new SeoValidationFailed('Canonical URL must use HTTPS.');
    }
  }
}
