export class BreadcrumbProfile {
  constructor(
    public includeInSchema: boolean = true,
    public overrides: Record<string, string> = {}
  ) {}
}\n