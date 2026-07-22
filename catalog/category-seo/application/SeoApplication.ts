import { CategorySeoAggregate } from '../domain/CategorySeoAggregate';
import { SeoRepository } from '../repository/SeoRepository';
import { SeoProfile } from '../domain/SeoProfile';
import { SeoMetadata } from '../domain/SeoMetadata';
import { CanonicalPolicy } from '../domain/CanonicalPolicy';
import { RobotsPolicy } from '../domain/RobotsPolicy';
import { OpenGraphProfile } from '../domain/OpenGraphProfile';
import { TwitterCardProfile } from '../domain/TwitterCardProfile';
import { BreadcrumbProfile } from '../domain/BreadcrumbProfile';
import { HreflangProfile } from '../domain/HreflangProfile';
import { SeoLifecycle } from '../domain/SeoLifecycle';
import { SeoVersion } from '../domain/SeoVersion';
import { SeoId, MetaTitle, MetaDescription, MetaKeywordSet, CanonicalUrl } from '../domain/ValueObjects';
import { DuplicateCanonicalUrl } from '../domain/SeoErrors';
import { SeoProfileCreated, SeoProfileUpdated, SeoProfileArchived, SeoProfileRestored, CanonicalChanged } from '../domain/SeoEvents';

export class SeoApplication {
  constructor(private readonly repository: SeoRepository) {}

  async createSeoProfile(categoryId: string, title: string, description: string, canonical: string | null): Promise<CategorySeoAggregate> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (existing) {
      throw new Error("SeoProfileAlreadyExists");
    }

    if (canonical) {
      const canonicalExists = await this.repository.findByCanonicalUrl(canonical);
      if (canonicalExists) throw new DuplicateCanonicalUrl(`Canonical URL ${canonical} is already in use.`);
    }

    const metadata = new SeoMetadata(new MetaTitle(title), new MetaDescription(description), new MetaKeywordSet([]));
    const canonicalPolicy = new CanonicalPolicy(new CanonicalUrl(canonical));
    
    const profile = new SeoProfile(
      new SeoId('seo-' + Date.now()),
      categoryId,
      metadata,
      canonicalPolicy,
      new RobotsPolicy(),
      new OpenGraphProfile(),
      new TwitterCardProfile(),
      [],
      new BreadcrumbProfile(),
      new HreflangProfile()
    );

    const aggregate = new CategorySeoAggregate(profile, new SeoLifecycle(), new SeoVersion());

    await this.repository.save(aggregate);
    // emit SeoProfileCreated
    return aggregate;
  }

  async updateSeoProfile(seoId: string, profile: SeoProfile): Promise<void> {
    const aggregate = await this.repository.findById(seoId);
    if (!aggregate) throw new Error("SEO Profile not found");

    if (profile.canonical.url.value) {
      const canonicalExists = await this.repository.findByCanonicalUrl(profile.canonical.url.value);
      // Ensure we don't throw if the duplicate is our own record
      if (canonicalExists && canonicalExists.profile.id.value !== seoId) {
        throw new DuplicateCanonicalUrl(`Canonical URL ${profile.canonical.url.value} is already in use.`);
      }
    }

    const oldCanonical = aggregate.profile.canonical.url.value;
    aggregate.updateProfile(profile);
    await this.repository.save(aggregate);
    // emit SeoProfileUpdated
    
    if (oldCanonical !== profile.canonical.url.value) {
      // emit CanonicalChanged
    }
  }

  async archiveSeoProfile(seoId: string): Promise<void> {
    const aggregate = await this.repository.findById(seoId);
    if (!aggregate) throw new Error("SEO Profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit SeoProfileArchived
  }

  async restoreSeoProfile(seoId: string): Promise<void> {
    const aggregate = await this.repository.findById(seoId);
    if (!aggregate) throw new Error("SEO Profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit SeoProfileRestored
  }

  async getSeoProfile(seoId: string): Promise<CategorySeoAggregate | null> {
    return await this.repository.findById(seoId);
  }

  async validateSeoProfile(seoId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(seoId);
    return aggregate !== null;
  }
}\n