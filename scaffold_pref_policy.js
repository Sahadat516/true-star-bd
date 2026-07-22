const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Errors
createFile('src/modules/preferences/application/errors/policy.errors.ts', `
import { HttpException, HttpStatus } from '@nestjs/common';

export class PreferenceValidationFailedException extends HttpException {
  constructor(reason: string) {
    super(\`Preference validation failed: \${reason}\`, HttpStatus.BAD_REQUEST);
  }
}

export class PreferencePolicyViolationException extends HttpException {
  constructor(reason: string) {
    super(\`Policy violation: \${reason}\`, HttpStatus.FORBIDDEN);
  }
}

export class ImmutablePreferenceException extends HttpException {
  constructor(key: string) {
    super(\`Preference is immutable: \${key}\`, HttpStatus.FORBIDDEN);
  }
}

export class ReservedPreferenceException extends HttpException {
  constructor(key: string) {
    super(\`Cannot modify reserved preference: \${key}\`, HttpStatus.FORBIDDEN);
  }
}

export class InvalidPreferenceTypeException extends HttpException {
  constructor(key: string, expected: string) {
    super(\`Invalid type for \${key}, expected \${expected}\`, HttpStatus.BAD_REQUEST);
  }
}
`);

// 2. Domain & Interfaces
createFile('src/modules/preferences/domain/policy/preference.policy.ts', `
export type PreferenceValueType = 'string' | 'number' | 'boolean' | 'enum' | 'object';

export interface PreferenceRule {
  key: string;
  category: string;
  type: PreferenceValueType;
  required?: boolean;
  immutable?: boolean;
  readOnly?: boolean;
  enumValues?: any[];
  min?: number;
  max?: number;
  maxLength?: number;
}

export interface IPreferencePolicyEngine {
  validateUpdate(userId: string, category: string, key: string, value: any): void;
}
`);

// 3. Rule Registry
createFile('src/modules/preferences/domain/policy/preference.rule-registry.ts', `
import { Injectable } from '@nestjs/common';
import { PreferenceRule } from './preference.policy';

@Injectable()
export class PreferenceRuleRegistry {
  private rules: Map<string, PreferenceRule> = new Map();

  constructor() {
    this.registerDefaultRules();
  }

  private registerDefaultRules() {
    this.register({ category: 'system', key: 'theme', type: 'enum', enumValues: ['light', 'dark', 'system'], required: true });
    this.register({ category: 'system', key: 'language', type: 'string', maxLength: 10, required: true });
    this.register({ category: 'notifications', key: 'email', type: 'boolean' });
    this.register({ category: 'notifications', key: 'push', type: 'boolean' });
    
    // Example immutable internal flag
    this.register({ category: 'internal', key: 'migrationStatus', type: 'string', immutable: true, readOnly: true });
  }

  register(rule: PreferenceRule) {
    const compositeKey = \`\${rule.category}:\${rule.key}\`;
    this.rules.set(compositeKey, rule);
  }

  getRule(category: string, key: string): PreferenceRule | undefined {
    return this.rules.get(\`\${category}:\${key}\`);
  }
}
`);

// 4. Policy Engine
createFile('src/modules/preferences/application/validation/preference.policy-engine.ts', `
import { Injectable } from '@nestjs/common';
import { PreferenceRuleRegistry } from '../../domain/policy/preference.rule-registry';
import { IPreferencePolicyEngine } from '../../domain/policy/preference.policy';
import {
  PreferenceValidationFailedException,
  ImmutablePreferenceException,
  ReservedPreferenceException,
  InvalidPreferenceTypeException,
  PreferencePolicyViolationException
} from '../errors/policy.errors';

@Injectable()
export class PreferencePolicyEngine implements IPreferencePolicyEngine {
  constructor(private readonly registry: PreferenceRuleRegistry) {}

  validateUpdate(userId: string, category: string, key: string, value: any): void {
    // 1. Reserved keys Check
    if (category.startsWith('sys_') || key.startsWith('internal_')) {
      if (category !== 'system' && category !== 'internal') {
         throw new ReservedPreferenceException(\`\${category}:\${key}\`);
      }
    }

    const rule = this.registry.getRule(category, key);
    
    // 2. Unknown Key Rejection (Optional strict mode, but let's allow dynamic if no rule exists except for specific categories)
    if (!rule) {
      if (category === 'system' || category === 'internal') {
        throw new PreferencePolicyViolationException(\`Unknown key in strict category: \${category}:\${key}\`);
      }
      return; // Dynamic schema allowed for others
    }

    // 3. Immutable / ReadOnly Check
    if (rule.immutable || rule.readOnly) {
      throw new ImmutablePreferenceException(\`\${category}:\${key}\`);
    }

    // 4. Type & Constraint Check
    this.validateType(rule, value);
  }

  private validateType(rule: any, value: any): void {
    if (value === null || value === undefined) {
      if (rule.required) throw new PreferenceValidationFailedException(\`\${rule.category}:\${rule.key} is required\`);
      return;
    }

    switch (rule.type) {
      case 'string':
        if (typeof value !== 'string') throw new InvalidPreferenceTypeException(rule.key, 'string');
        if (rule.maxLength && value.length > rule.maxLength) {
          throw new PreferenceValidationFailedException(\`\${rule.key} exceeds max length of \${rule.maxLength}\`);
        }
        break;
      case 'number':
        if (typeof value !== 'number') throw new InvalidPreferenceTypeException(rule.key, 'number');
        if (rule.min !== undefined && value < rule.min) throw new PreferenceValidationFailedException(\`\${rule.key} is below min \${rule.min}\`);
        if (rule.max !== undefined && value > rule.max) throw new PreferenceValidationFailedException(\`\${rule.key} is above max \${rule.max}\`);
        break;
      case 'boolean':
        if (typeof value !== 'boolean') throw new InvalidPreferenceTypeException(rule.key, 'boolean');
        break;
      case 'enum':
        if (!rule.enumValues?.includes(value)) {
          throw new PreferenceValidationFailedException(\`\${rule.key} must be one of: \${rule.enumValues?.join(', ')}\`);
        }
        break;
      default:
        break;
    }
  }
}
`);

// 5. Update the Use Case
const updateUseCasePath = path.join(basePath, 'src/modules/preferences/application/use-cases/update-preferences.use-case.ts');
const updatedUseCaseCode = `
import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { UpdatePreferencesDto } from '../../presentation/dto/preferences.dto';
import { DuplicatePreferenceException, InvalidPreferenceValueException } from '../errors/preferences.errors';
import { PreferencePolicyEngine } from '../validation/preference.policy-engine';

@Injectable()
export class UpdatePreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository,
    private readonly policyEngine: PreferencePolicyEngine
  ) {}

  async execute(userId: string, dto: UpdatePreferencesDto, correlationId: string) {
    // Validate uniqueness
    const keys = new Set();
    for (const update of dto.updates) {
      const composite = \`\${update.category}:\${update.key}\`;
      if (keys.has(composite)) {
        throw new DuplicatePreferenceException();
      }
      keys.add(composite);
      
      // Validate value size (e.g. max 10KB stringified)
      if (JSON.stringify(update.value).length > 10240) {
        throw new InvalidPreferenceValueException();
      }

      // Execute Policy Engine
      this.policyEngine.validateUpdate(userId, update.category, update.key, update.value);
    }

    return this.repo.update(userId, dto.updates, dto.currentVersion);
  }
}
`;
fs.writeFileSync(updateUseCasePath, updatedUseCaseCode.trim() + '\n', 'utf8');

// 6. Update Module
const modulePath = path.join(basePath, 'src/modules/preferences/preferences.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');
if (!moduleContent.includes('PreferencePolicyEngine')) {
  moduleContent = moduleContent.replace(
    "import { UpdatePreferences } from './application/use-cases/update-preferences.use-case';",
    "import { UpdatePreferences } from './application/use-cases/update-preferences.use-case';\nimport { PreferencePolicyEngine } from './application/validation/preference.policy-engine';\nimport { PreferenceRuleRegistry } from './domain/policy/preference.rule-registry';"
  );
  moduleContent = moduleContent.replace(
    "UpdatePreferences,",
    "UpdatePreferences,\n    PreferencePolicyEngine,\n    PreferenceRuleRegistry,"
  );
  fs.writeFileSync(modulePath, moduleContent);
}

// 7. Docs
createFile('docs/USER_PREFERENCES_POLICY.md', `
# User Preferences Validation & Policy Engine (Sprint 03.4.4)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need a highly robust and extensible validation engine for preferences to ensure dynamic JSON fields do not compromise data integrity.
* **Decision**: We extract all validation logic out of the Application Use Cases and Controllers into a \`PreferencePolicyEngine\` powered by an in-memory \`PreferenceRuleRegistry\`.

## Rule Priority Diagram
\`\`\`mermaid
flowchart TD
    A[Incoming Update Request] --> B{Is key reserved?}
    B -- Yes --> C[Throw ReservedPreferenceException]
    B -- No --> D{Does Rule Exist?}
    D -- Yes --> E{Is Immutable?}
    E -- Yes --> F[Throw ImmutablePreferenceException]
    E -- No --> G[Validate Type / Bounds]
    G --> H[Persist]
    D -- No --> I{Is Strict Category?}
    I -- Yes --> J[Throw PolicyViolation]
    I -- No --> H
\`\`\`
`);

console.log('Successfully scaffolded the Preferences Policy Engine.');
