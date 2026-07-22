import { HttpException, HttpStatus } from '@nestjs/common';

export class PreferenceValidationFailedException extends HttpException {
  constructor(reason: string) {
    super(`Preference validation failed: ${reason}`, HttpStatus.BAD_REQUEST);
  }
}

export class PreferencePolicyViolationException extends HttpException {
  constructor(reason: string) {
    super(`Policy violation: ${reason}`, HttpStatus.FORBIDDEN);
  }
}

export class ImmutablePreferenceException extends HttpException {
  constructor(key: string) {
    super(`Preference is immutable: ${key}`, HttpStatus.FORBIDDEN);
  }
}

export class ReservedPreferenceException extends HttpException {
  constructor(key: string) {
    super(`Cannot modify reserved preference: ${key}`, HttpStatus.FORBIDDEN);
  }
}

export class InvalidPreferenceTypeException extends HttpException {
  constructor(key: string, expected: string) {
    super(`Invalid type for ${key}, expected ${expected}`, HttpStatus.BAD_REQUEST);
  }
}
