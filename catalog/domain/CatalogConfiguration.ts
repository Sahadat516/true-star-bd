export class CatalogConfiguration {
  constructor(
    public isPublic: boolean = true,
    public allowVendorExtensions: boolean = false,
    public strictTaxonomy: boolean = true,
    public properties: Record<string, any> = {}
  ) {}
}\n