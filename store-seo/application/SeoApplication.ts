import { SeoRepository } from '../repository/SeoRepository';
import { SeoAggregate } from '../domain/SeoAggregate';
import { SeoProfile } from '../domain/ValueObjects';
import { SeoValidationService } from '../domain/SeoValidationService';
import { SeoProfileAlreadyExists, DuplicateCanonicalUrl } from '../domain/SeoErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateSeoProfile {
  constructor(private repo: SeoRepository, private validationService: SeoValidationService) {}

  async execute(storeId: string, profile: SeoProfile): Promise<string> {
    const existing = await this.repo.findByStoreId(storeId);
    if (existing) throw new SeoProfileAlreadyExists();

    const canonicalCheck = await this.repo.findByCanonical(profile.canonicalUrl.url);
    if (canonicalCheck) throw new DuplicateCanonicalUrl();

    const agg = SeoAggregate.create(generateId(), storeId, profile, this.validationService);
    await this.repo.save(agg);
    return agg.id;
  }
}

export class UpdateSeoProfile {
  constructor(private repo: SeoRepository, private validationService: SeoValidationService) {}

  async execute(seoId: string, profile: SeoProfile, reason: string): Promise<void> {
    const agg = await this.repo.findById(seoId);
    if (!agg) throw new Error('SEO Profile not found');

    if (agg.profile.canonicalUrl.url !== profile.canonicalUrl.url) {
      const canonicalCheck = await this.repo.findByCanonical(profile.canonicalUrl.url);
      if (canonicalCheck && canonicalCheck.id !== agg.id) throw new DuplicateCanonicalUrl();
    }
    
    agg.updateProfile(profile, reason, this.validationService);
    await this.repo.save(agg);
  }
}

export class ArchiveSeoProfile {
  constructor(private repo: SeoRepository) {}
  async execute(seoId: string): Promise<void> {
    const agg = await this.repo.findById(seoId);
    if (!agg) throw new Error('SEO profile not found');
    agg.archive();
    await this.repo.save(agg);
  }
}

export class RestoreSeoProfile {
  constructor(private repo: SeoRepository) {}
  async execute(seoId: string): Promise<void> {
    const agg = await this.repo.findById(seoId);
    if (!agg) throw new Error('SEO profile not found');
    agg.restore();
    await this.repo.save(agg);
  }
}

export class ValidateSeoProfile {
  constructor(private validationService: SeoValidationService) {}
  execute(profile: SeoProfile): void {
    this.validationService.validateProfile(profile);
  }
}
