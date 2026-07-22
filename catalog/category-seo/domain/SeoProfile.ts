import { SeoId } from './ValueObjects';
import { SeoMetadata } from './SeoMetadata';
import { CanonicalPolicy } from './CanonicalPolicy';
import { RobotsPolicy } from './RobotsPolicy';
import { OpenGraphProfile } from './OpenGraphProfile';
import { TwitterCardProfile } from './TwitterCardProfile';
import { StructuredDataProfile } from './StructuredDataProfile';
import { BreadcrumbProfile } from './BreadcrumbProfile';
import { HreflangProfile } from './HreflangProfile';

export class SeoProfile {
  public futureAISearchMetadata: Record<string, any> = {};
  public futureLLMMetadata: Record<string, any> = {};
  public futureRichSnippets: Record<string, any> = {};
  public futureSitemapMetadata: Record<string, any> = {};

  constructor(
    public readonly id: SeoId,
    public categoryId: string,
    public metadata: SeoMetadata,
    public canonical: CanonicalPolicy,
    public robots: RobotsPolicy,
    public openGraph: OpenGraphProfile,
    public twitterCard: TwitterCardProfile,
    public structuredData: StructuredDataProfile[],
    public breadcrumb: BreadcrumbProfile,
    public hreflang: HreflangProfile
  ) {}
}\n