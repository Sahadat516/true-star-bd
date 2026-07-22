import { CanonicalNameId } from './ValueObjects';
export class CanonicalName {
  constructor(
    public readonly id: CanonicalNameId,
    public name: string
  ) {}
}\n