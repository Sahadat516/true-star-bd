import { CanonicalUrl } from './ValueObjects';
import { SeoValidationFailed } from './SeoErrors';

export class CanonicalPolicy {
  constructor(public url: CanonicalUrl) {}

  static validate(policy: CanonicalPolicy) {
    if (policy.url.value && !policy.url.value.startsWith('https://')) {
      throw new SeoValidationFailed('Canonical URL must be a valid HTTPS absolute URL.');
    }
  }
}\n