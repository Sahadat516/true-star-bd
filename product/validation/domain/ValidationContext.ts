export class ValidationContext {
  constructor(
    public readonly targetId: string, // ProductId or VariantId
    public readonly targetType: 'PRODUCT' | 'VARIANT',
    public payload: Record<string, any>
  ) {}
}\n