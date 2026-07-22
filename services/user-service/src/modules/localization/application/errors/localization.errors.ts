import { HttpException, HttpStatus } from '@nestjs/common';

export class LocalizationNotFoundException extends HttpException {
  constructor() {
    super('Localization settings not found', HttpStatus.NOT_FOUND);
  }
}

export class LocalizationAlreadyExistsException extends HttpException {
  constructor() {
    super('Localization settings already exist for this user', HttpStatus.CONFLICT);
  }
}

export class UnsupportedLocaleException extends HttpException {
  constructor(locale: string) {
    super(`Unsupported locale: ${locale}`, HttpStatus.BAD_REQUEST);
  }
}

export class UnsupportedLanguageException extends HttpException {
  constructor(lang: string) {
    super(`Unsupported language: ${lang}`, HttpStatus.BAD_REQUEST);
  }
}

export class UnsupportedTimezoneException extends HttpException {
  constructor(tz: string) {
    super(`Unsupported timezone: ${tz}`, HttpStatus.BAD_REQUEST);
  }
}

export class InvalidLocalizationRequestException extends HttpException {
  constructor(reason: string) {
    super(`Invalid localization request: ${reason}`, HttpStatus.BAD_REQUEST);
  }
}
