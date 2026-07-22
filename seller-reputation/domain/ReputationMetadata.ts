export class ReputationMetadata {
  constructor(
    public readonly region: string,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public auditLog: string[]
  ) {}
}\n