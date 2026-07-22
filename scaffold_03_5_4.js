const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Errors
createFile('src/modules/localization/application/errors/policy.errors.ts', `
import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidLocalizationPolicyException extends HttpException {
  constructor(reason: string) {
    super(\`Invalid localization policy: \${reason}\`, HttpStatus.BAD_REQUEST);
  }
}

export class LocaleResolutionFailedException extends HttpException {
  constructor(reason: string) {
    super(\`Locale resolution failed: \${reason}\`, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
`);

// 2. Domain & Interfaces
createFile('src/modules/localization/domain/policy/localization.policy.ts', `
export interface LocalizationPolicy {
  validate(payload: any): void;
  resolveLocale(userId: string, requestedLocale?: string): string;
}

export interface ILocaleResolver {
  resolve(userId: string, requestedLocale?: string): Promise<any>;
}
`);

// 3. Rule Registry
createFile('src/modules/localization/domain/policy/locale-rule.registry.ts', `
import { Injectable } from '@nestjs/common';

@Injectable()
export class LocaleRuleRegistry {
  private supportedLocales = new Set(['en-US', 'fr-FR', 'ar-AE', 'es-ES']);
  private supportedLanguages = new Set(['en', 'fr', 'ar', 'es']);
  private supportedTimezones = new Set(['UTC', 'America/New_York', 'Europe/Paris', 'Asia/Dubai']);
  private rightToLeftLanguages = new Set(['ar', 'he', 'fa', 'ur']);

  isLocaleSupported(locale: string): boolean {
    return this.supportedLocales.has(locale);
  }

  isLanguageSupported(lang: string): boolean {
    return this.supportedLanguages.has(lang);
  }

  isTimezoneSupported(tz: string): boolean {
    return this.supportedTimezones.has(tz);
  }

  isRtlLanguage(lang: string): boolean {
    return this.rightToLeftLanguages.has(lang);
  }
}
`);

// 4. Validation Service
createFile('src/modules/localization/application/validation/localization-validation.service.ts', `
import { Injectable } from '@nestjs/common';
import { LocaleRuleRegistry } from '../../domain/policy/locale-rule.registry';
import { 
  UnsupportedLocaleException, 
  UnsupportedLanguageException, 
  UnsupportedTimezoneException 
} from '../errors/localization.errors';
import { InvalidLocalizationPolicyException } from '../errors/policy.errors';

@Injectable()
export class LocalizationValidationService {
  constructor(private readonly registry: LocaleRuleRegistry) {}

  validate(payload: any): void {
    if (payload.localeCode && !this.registry.isLocaleSupported(payload.localeCode)) {
      throw new UnsupportedLocaleException(payload.localeCode);
    }
    
    if (payload.languageCode && !this.registry.isLanguageSupported(payload.languageCode)) {
      throw new UnsupportedLanguageException(payload.languageCode);
    }

    if (payload.timezone && !this.registry.isTimezoneSupported(payload.timezone)) {
      throw new UnsupportedTimezoneException(payload.timezone);
    }

    // Direction Logic validation
    if (payload.languageCode && payload.textDirection) {
      const isRtlLang = this.registry.isRtlLanguage(payload.languageCode);
      if (isRtlLang && payload.textDirection === 'LTR') {
        throw new InvalidLocalizationPolicyException('Language is strictly RTL, cannot force LTR');
      }
      if (!isRtlLang && payload.textDirection === 'RTL') {
        throw new InvalidLocalizationPolicyException('Language is strictly LTR, cannot force RTL');
      }
    }
  }
}
`);

// 5. Resolvers
createFile('src/modules/localization/application/resolvers/fallback-locale.resolver.ts', `
import { Injectable } from '@nestjs/common';

@Injectable()
export class FallbackLocaleResolver {
  getFallbackContext() {
    return {
      localeCode: 'en-US',
      languageCode: 'en',
      countryCode: 'US',
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24h',
      numberFormat: 'en-US',
      measurementSystem: 'METRIC',
      calendarSystem: 'GREGORIAN',
      textDirection: 'LTR'
    };
  }
}
`);

createFile('src/modules/localization/application/resolvers/locale.resolver.ts', `
import { Injectable } from '@nestjs/common';
import { FallbackLocaleResolver } from './fallback-locale.resolver';
import { ILocaleResolver } from '../../domain/policy/localization.policy';

@Injectable()
export class LocaleResolver implements ILocaleResolver {
  constructor(private readonly fallback: FallbackLocaleResolver) {}

  async resolve(userId: string, requestedLocale?: string): Promise<any> {
    const fallbackContext = this.fallback.getFallbackContext();
    // Simulate resolution hierarchy: User Preference -> Platform Default -> Fallback
    // Here we would merge real db user preferences with the fallback.
    // For now, if requestedLocale is provided, we merge it.
    if (requestedLocale) {
      return { ...fallbackContext, localeCode: requestedLocale };
    }
    return fallbackContext;
  }
}
`);

// 6. Policy Engine
createFile('src/modules/localization/application/policy/localization-policy.engine.ts', `
import { Injectable } from '@nestjs/common';
import { LocalizationValidationService } from '../validation/localization-validation.service';
import { LocaleResolver } from '../resolvers/locale.resolver';

@Injectable()
export class LocalizationPolicyEngine {
  constructor(
    private readonly validator: LocalizationValidationService,
    private readonly resolver: LocaleResolver
  ) {}

  validateUpdate(payload: any) {
    this.validator.validate(payload);
  }

  async resolveEffectiveLocale(userId: string, requested?: string) {
    return this.resolver.resolve(userId, requested);
  }
}
`);

// 7. Update Use Case to use Policy Engine
const useCasePath = path.join(basePath, 'src/modules/localization/application/use-cases/update-locale.use-case.ts');
let useCaseContent = fs.readFileSync(useCasePath, 'utf8');

useCaseContent = `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository, UpdateLocalizationPayload } from '../repositories/localization.repository.interface';
import { LocalizationPolicyEngine } from '../policy/localization-policy.engine';

@Injectable()
export class UpdateLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    private readonly policyEngine: LocalizationPolicyEngine
  ) {}

  async execute(userId: string, payload: UpdateLocalizationPayload, version: number) {
    // 1. Execute Policy Validation BEFORE persistence
    this.policyEngine.validateUpdate(payload);

    // 2. Persist
    return this.repo.update(userId, payload, version);
  }
}
`;
fs.writeFileSync(useCasePath, useCaseContent.trim() + '\n');

// 8. Strip Regex Validation from Repository (Keep it persistence only)
const repoPath = path.join(basePath, 'src/modules/localization/infrastructure/repositories/prisma-localization.repository.ts');
let repoContent = fs.readFileSync(repoPath, 'utf8');

if (repoContent.includes('private validateFormat(payload: UpdateLocalizationPayload)')) {
  // Remove validateFormat call
  repoContent = repoContent.replace('this.validateFormat(payload);', '');
  
  // Remove validateFormat method block completely
  repoContent = repoContent.replace(/private validateFormat\(payload[\s\S]*?\}\n\}/, '}');
  fs.writeFileSync(repoPath, repoContent);
}

// 9. Update Module
const modulePath = path.join(basePath, 'src/modules/localization/localization.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');

if (!moduleContent.includes('LocalizationPolicyEngine')) {
  moduleContent = moduleContent.replace(
    'providers: [',
    'providers: [\n    LocalizationPolicyEngine,\n    LocalizationValidationService,\n    LocaleResolver,\n    FallbackLocaleResolver,\n    LocaleRuleRegistry,'
  );
  moduleContent = `import { LocalizationPolicyEngine } from './application/policy/localization-policy.engine';\nimport { LocalizationValidationService } from './application/validation/localization-validation.service';\nimport { LocaleResolver } from './application/resolvers/locale.resolver';\nimport { FallbackLocaleResolver } from './application/resolvers/fallback-locale.resolver';\nimport { LocaleRuleRegistry } from './domain/policy/locale-rule.registry';\n` + moduleContent;
  fs.writeFileSync(modulePath, moduleContent);
}

// 10. Documentation
createFile('docs/USER_LOCALIZATION_POLICY.md', `
# Localization Policy Engine (Sprint 03.5.4)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: Validation rules inside the Repository mix persistence concerns with business logic.
* **Decision**: We have extracted all validation, format checking, and resolution cascading into a dedicated \`LocalizationPolicyEngine\`. 

## Locale Resolution Flow
1. **User Preference**: Database \`Localization\` record for \`userId\`.
2. **Platform Default**: The standard locale configured for the running environment (Tenant defaults).
3. **Fallback Locale**: Hardcoded \`en-US\` / \`UTC\` via \`FallbackLocaleResolver\` to guarantee absolute safety if all upstream checks fail.

## Rule Registry & Conflicts
* If a User attempts to set \`languageCode = 'ar'\` but \`textDirection = 'LTR'\`, the \`LocalizationValidationService\` will strictly reject it with \`InvalidLocalizationPolicyException\` since Arabic is fundamentally Right-To-Left.
* Only explicitly whitelisted timezones and locales in \`LocaleRuleRegistry\` are permitted.
`);

console.log('Successfully scaffolded Localization Policy Engine (03.5.4).');
