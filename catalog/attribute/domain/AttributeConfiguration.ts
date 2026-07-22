export class AttributeConfiguration {
  constructor(
    public isRequired: boolean = false,
    public isSearchable: boolean = false,
    public isFilterable: boolean = false,
    public isComparable: boolean = false,
    public isVariant: boolean = false,
    public isLocalizable: boolean = false,
    public defaultValue: any = null,
    public validationRules: Record<string, any> = {}
  ) {}
}\n