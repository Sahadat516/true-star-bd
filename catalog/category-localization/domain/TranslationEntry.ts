import { TranslationId, TranslationStatus } from './ValueObjects';

export class TranslationEntry {
  constructor(
    public readonly id: TranslationId,
    public name: string,
    public slug: string,
    public description: string = '',
    public status: TranslationStatus = TranslationStatus.PENDING
  ) {}
}\n