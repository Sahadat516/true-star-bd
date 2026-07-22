import { TaxonomyId } from './ValueObjects';
import { CanonicalName } from './CanonicalName';
import { SynonymDefinition } from './SynonymDefinition';
import { AttributeTemplate } from './AttributeTemplate';
import { ConstraintDefinition } from './ConstraintDefinition';
import { ClassificationRule } from './ClassificationRule';
import { LocalizationProfile } from './LocalizationProfile';

export class TaxonomyDefinition {
  public searchMetadata: Record<string, any> = {};
  public futureAIClassification: string[] = [];
  public futureSemanticSearch: string[] = [];
  public futureRecommendationHooks: string[] = [];
  
  constructor(
    public readonly id: TaxonomyId,
    public categoryId: string,
    public canonicalNames: CanonicalName[] = [],
    public synonyms: SynonymDefinition[] = [],
    public templates: AttributeTemplate[] = [],
    public constraints: ConstraintDefinition[] = [],
    public rules: ClassificationRule[] = [],
    public localization: LocalizationProfile = new LocalizationProfile()
  ) {}
}\n