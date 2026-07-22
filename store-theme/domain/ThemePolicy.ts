import { ThemeConfiguration, ThemeToken, ThemeLayout } from './ValueObjects';
import { InvalidThemeToken, InvalidLayoutReference, ThemeValidationFailed } from './ThemeErrors';

export class ThemePolicy {
  // A set of reserved system tokens that cannot be overwritten by custom themes
  private reservedTokens = new Set(['system.font.primary', 'system.spacing.base']);

  public validateConfiguration(config: ThemeConfiguration): void {
    const tokenRefs = new Set<string>();

    for (const token of config.tokens) {
      if (!token.tokenRef) throw new InvalidThemeToken('Token reference cannot be empty.');
      if (this.reservedTokens.has(token.tokenRef)) throw new ThemeValidationFailed(`Token ${token.tokenRef} is a reserved system token.`);
      if (tokenRefs.has(token.tokenRef)) throw new InvalidThemeToken(`Duplicate token definition: ${token.tokenRef}`);
      tokenRefs.add(token.tokenRef);
    }

    for (const variable of config.variables) {
      if (!tokenRefs.has(variable.mappedToken) && !this.reservedTokens.has(variable.mappedToken)) {
        throw new InvalidThemeToken(`Variable ${variable.variableRef} maps to undefined token ${variable.mappedToken}`);
      }
    }

    for (const layout of config.layouts) {
      if (!layout.layoutRef) throw new InvalidLayoutReference('Layout reference cannot be empty.');
    }
  }
}
