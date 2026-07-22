export class HreflangProfile {
  constructor(
    public enableHreflang: boolean = true,
    public alternateUrls: Record<string, string> = {}
  ) {}
}\n