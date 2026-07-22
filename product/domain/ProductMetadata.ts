export class ProductMetadata {
  constructor(
    public tags: string[] = [],
    public customAttributes: Record<string, any> = {}
  ) {}
}\n