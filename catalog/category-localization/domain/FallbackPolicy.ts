import { InvalidFallbackChain } from './LocalizationErrors';

export class FallbackPolicy {
  constructor(
    public defaultLocale: string,
    public fallbackMap: Record<string, string> = {}
  ) {}

  static validate(chain: FallbackPolicy) {
    // Detect circular fallbacks
    for (const locale in chain.fallbackMap) {
      let current = locale;
      let depth = 0;
      while (chain.fallbackMap[current]) {
        current = chain.fallbackMap[current];
        depth++;
        if (depth > 10) { // arbitrary threshold to break infinite loops
          throw new InvalidFallbackChain(`Circular or extremely deep fallback detected starting at ${locale}`);
        }
        if (current === locale) {
          throw new InvalidFallbackChain(`Circular fallback detected for locale ${locale}`);
        }
      }
    }
  }
}\n