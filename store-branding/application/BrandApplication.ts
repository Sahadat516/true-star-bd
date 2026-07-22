import { BrandRepository } from '../repository/BrandRepository';
import { StoreBrandAggregate } from '../domain/StoreBrandAggregate';
import { StoreBrandProfile, BrandMetadata } from '../domain/ValueObjects';
import { BrandValidationService } from '../domain/BrandValidationService';
import { BrandProfileAlreadyExists } from '../domain/BrandErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateBranding {
  constructor(private repo: BrandRepository, private validationService: BrandValidationService) {}

  async execute(storeId: string, profile: StoreBrandProfile, metadata: BrandMetadata): Promise<string> {
    const existing = await this.repo.findByStoreId(storeId);
    if (existing) throw new BrandProfileAlreadyExists();

    const agg = StoreBrandAggregate.create(generateId(), storeId, profile, metadata, this.validationService);
    await this.repo.save(agg);
    return agg.id;
  }
}

export class UpdateBranding {
  constructor(private repo: BrandRepository, private validationService: BrandValidationService) {}

  async execute(brandId: string, profile: StoreBrandProfile, reason: string): Promise<void> {
    const agg = await this.repo.findById(brandId);
    if (!agg) throw new Error('Branding profile not found');
    
    agg.updateProfile(profile, reason, this.validationService);
    await this.repo.save(agg);
  }
}

export class ArchiveBranding {
  constructor(private repo: BrandRepository) {}
  async execute(brandId: string): Promise<void> {
    const agg = await this.repo.findById(brandId);
    if (!agg) throw new Error('Branding profile not found');
    agg.archive();
    await this.repo.save(agg);
  }
}

export class RestoreBranding {
  constructor(private repo: BrandRepository) {}
  async execute(brandId: string): Promise<void> {
    const agg = await this.repo.findById(brandId);
    if (!agg) throw new Error('Branding profile not found');
    agg.restore();
    await this.repo.save(agg);
  }
}
