export class OperationsMetadata {
  constructor(
    public lastLoginAt: Date = new Date(),
    public isFirstTimeSetup: boolean = true
  ) {}
}\n