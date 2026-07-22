export class CategoryMetadata {
  public futureRegionalCategories: string[] = [];
  public futureAIClassification: boolean = false;
  public futureSEOMetadata: Record<string, string> = {};
  
  constructor(
    public locale: string = 'en-US',
    public tags: string[] = []
  ) {}
}\n