export class CatalogMetadata {
  public futureMultiLanguage: string[] = [];
  public futureRegionalCatalog: string[] = [];
  public futureAIClassification: boolean = false;
  public futureTaxonomyEngine: boolean = false;
  
  constructor(
    public locale: string = 'en-US',
    public tags: string[] = []
  ) {}
}\n