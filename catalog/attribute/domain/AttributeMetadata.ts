export class AttributeMetadata {
  public futureAIHint: string | null = null;
  public futureDisplayRules: Record<string, any> = {};
  
  constructor(
    public groupName: string = 'General',
    public tags: string[] = []
  ) {}
}\n