import { Injectable } from '@nestjs/common';
import * as zxcvbn from 'zxcvbn';

export interface PasswordPolicyConfig {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSymbols: boolean;
  minScore: number; // 0-4 from zxcvbn
}

export interface PasswordValidationResult {
  isValid: boolean;
  score: number;
  errors: string[];
}

@Injectable()
export class PasswordPolicy {
  private config: PasswordPolicyConfig = {
    minLength: 12,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSymbols: true,
    minScore: 3,
  };

  validate(password: string): PasswordValidationResult {
    const errors: string[] = [];

    if (password.length < this.config.minLength) errors.push(`Minimum length is ${this.config.minLength}`);
    if (password.length > this.config.maxLength) errors.push(`Maximum length is ${this.config.maxLength}`);
    
    if (this.config.requireUppercase && !/[A-Z]/.test(password)) errors.push('Requires uppercase letter');
    if (this.config.requireLowercase && !/[a-z]/.test(password)) errors.push('Requires lowercase letter');
    if (this.config.requireNumbers && !/[0-9]/.test(password)) errors.push('Requires number');
    if (this.config.requireSymbols && !/[^A-Za-z0-9]/.test(password)) errors.push('Requires special character');

    const result = zxcvbn(password);
    
    if (result.score < this.config.minScore) {
      errors.push('Password is too common or weak');
    }

    return {
      isValid: errors.length === 0,
      score: result.score,
      errors,
    };
  }
}
