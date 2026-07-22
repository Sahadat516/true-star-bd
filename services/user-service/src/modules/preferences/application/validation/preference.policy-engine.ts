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
         throw new ReservedPreferenceException(`${category}:${key}`);
      }
    }

    const rule = this.registry.getRule(category, key);
    
    // 2. Unknown Key Rejection (Optional strict mode, but let's allow dynamic if no rule exists except for specific categories)
    if (!rule) {
      if (category === 'system' || category === 'internal') {
        throw new PreferencePolicyViolationException(`Unknown key in strict category: ${category}:${key}`);
      }
      return; // Dynamic schema allowed for others
    }

    // 3. Immutable / ReadOnly Check
    if (rule.immutable || rule.readOnly) {
      throw new ImmutablePreferenceException(`${category}:${key}`);
    }

    // 4. Type & Constraint Check
    this.validateType(rule, value);
  }

  private validateType(rule: any, value: any): void {
    if (value === null || value === undefined) {
      if (rule.required) throw new PreferenceValidationFailedException(`${rule.category}:${rule.key} is required`);
      return;
    }

    switch (rule.type) {
      case 'string':
        if (typeof value !== 'string') throw new InvalidPreferenceTypeException(rule.key, 'string');
        if (rule.maxLength && value.length > rule.maxLength) {
          throw new PreferenceValidationFailedException(`${rule.key} exceeds max length of ${rule.maxLength}`);
        }
        break;
      case 'number':
        if (typeof value !== 'number') throw new InvalidPreferenceTypeException(rule.key, 'number');
        if (rule.min !== undefined && value < rule.min) throw new PreferenceValidationFailedException(`${rule.key} is below min ${rule.min}`);
        if (rule.max !== undefined && value > rule.max) throw new PreferenceValidationFailedException(`${rule.key} is above max ${rule.max}`);
        break;
      case 'boolean':
        if (typeof value !== 'boolean') throw new InvalidPreferenceTypeException(rule.key, 'boolean');
        break;
      case 'enum':
        if (!rule.enumValues?.includes(value)) {
          throw new PreferenceValidationFailedException(`${rule.key} must be one of: ${rule.enumValues?.join(', ')}`);
        }
        break;
      default:
        break;
    }
  }
}
