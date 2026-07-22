import { MimeType, DocumentCategory } from './ValueObjects';

export class DocumentPolicy {
  private allowedMimeTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);
  private maxSizeBytes = 10 * 1024 * 1024; // 10 MB

  public isAllowedMimeType(mime: MimeType): boolean {
    return this.allowedMimeTypes.has(mime);
  }

  public isAllowedSize(sizeBytes: number): boolean {
    return sizeBytes <= this.maxSizeBytes;
  }
}

export class DocumentRetentionPolicy {
  public canArchive(category: DocumentCategory, createdAt: Date): boolean {
    const yearsElapsed = (new Date().getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    
    // Financial and Tax documents must be retained for at least 7 years per general compliance.
    if (category === DocumentCategory.TaxDocument || category === DocumentCategory.BankDocument) {
      if (yearsElapsed < 7) return false;
    }
    
    return true;
  }
}
