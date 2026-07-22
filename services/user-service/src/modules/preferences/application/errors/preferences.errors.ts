import { HttpException, HttpStatus } from '@nestjs/common';

export class PreferencesNotFoundException extends HttpException {
  constructor() {
    super('Preferences not found', HttpStatus.NOT_FOUND);
  }
}

export class DuplicatePreferenceException extends HttpException {
  constructor() {
    super('Duplicate preference keys provided', HttpStatus.BAD_REQUEST);
  }
}

export class InvalidPreferenceKeyException extends HttpException {
  constructor(reason: string) {
    super(`Invalid preference key: ${reason}`, HttpStatus.BAD_REQUEST);
  }
}

export class InvalidPreferenceValueException extends HttpException {
  constructor() {
    super('Invalid preference value size', HttpStatus.BAD_REQUEST);
  }
}
