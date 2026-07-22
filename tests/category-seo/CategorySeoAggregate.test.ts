import { CategorySeoAggregate } from '../../catalog/category-seo/domain/CategorySeoAggregate';
import { SeoProfile } from '../../catalog/category-seo/domain/SeoProfile';
import { SeoMetadata } from '../../catalog/category-seo/domain/SeoMetadata';
import { CanonicalPolicy } from '../../catalog/category-seo/domain/CanonicalPolicy';
import { RobotsPolicy } from '../../catalog/category-seo/domain/RobotsPolicy';
import { OpenGraphProfile } from '../../catalog/category-seo/domain/OpenGraphProfile';
import { TwitterCardProfile } from '../../catalog/category-seo/domain/TwitterCardProfile';
import { BreadcrumbProfile } from '../../catalog/category-seo/domain/BreadcrumbProfile';
import { HreflangProfile } from '../../catalog/category-seo/domain/HreflangProfile';
import { SeoLifecycle } from '../../catalog/category-seo/domain/SeoLifecycle';
import { SeoVersion } from '../../catalog/category-seo/domain/SeoVersion';
import { SeoId, MetaTitle, MetaDescription, MetaKeywordSet, CanonicalUrl } from '../../catalog/category-seo/domain/ValueObjects';
import { InvalidSeoMetadata, SeoValidationFailed } from '../../catalog/category-seo/domain/SeoErrors';

describe('CategorySeoAggregate', () => {
  it('should restrict SEO Title length to 70 chars', () => {
    const longTitle = 'A'.repeat(71);
    const metadata = new SeoMetadata(new MetaTitle(longTitle), new MetaDescription('desc'), new MetaKeywordSet([]));
    const profile = new SeoProfile(
      new SeoId('1'), 'cat1', metadata, new CanonicalPolicy(new CanonicalUrl(null)), 
      new RobotsPolicy(), new OpenGraphProfile(), new TwitterCardProfile(), [], new BreadcrumbProfile(), new HreflangProfile()
    );

    expect(() => {
      new CategorySeoAggregate(profile, new SeoLifecycle(), new SeoVersion());
    }).toThrow(InvalidSeoMetadata);
  });

  it('should restrict SEO Description length to 160 chars', () => {
    const longDesc = 'A'.repeat(161);
    const metadata = new SeoMetadata(new MetaTitle('title'), new MetaDescription(longDesc), new MetaKeywordSet([]));
    const profile = new SeoProfile(
      new SeoId('1'), 'cat1', metadata, new CanonicalPolicy(new CanonicalUrl(null)), 
      new RobotsPolicy(), new OpenGraphProfile(), new TwitterCardProfile(), [], new BreadcrumbProfile(), new HreflangProfile()
    );

    expect(() => {
      new CategorySeoAggregate(profile, new SeoLifecycle(), new SeoVersion());
    }).toThrow(InvalidSeoMetadata);
  });

  it('should validate canonical URL protocol', () => {
    const metadata = new SeoMetadata(new MetaTitle('title'), new MetaDescription('desc'), new MetaKeywordSet([]));
    const profile = new SeoProfile(
      new SeoId('1'), 'cat1', metadata, new CanonicalPolicy(new CanonicalUrl('http://insecure.com')), // invalid
      new RobotsPolicy(), new OpenGraphProfile(), new TwitterCardProfile(), [], new BreadcrumbProfile(), new HreflangProfile()
    );

    expect(() => {
      new CategorySeoAggregate(profile, new SeoLifecycle(), new SeoVersion());
    }).toThrow(SeoValidationFailed);
  });
});\n