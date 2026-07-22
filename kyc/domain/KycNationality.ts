import { NationalityCode } from './ValueObjects';
import { InvalidNationality } from './KycErrors';

export class KycNationality {
  constructor(
    public readonly code: NationalityCode,
    public readonly isHighRisk: boolean = false
  ) {
    if (code.length < 2 || code.length > 3) {
      throw new InvalidNationality(code);
    }
  }
}
