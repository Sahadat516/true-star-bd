import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidLocalizationPolicyException extends HttpException {
  constructor(reason: string) {
    super(`Invalid localization policy: ${reason}`, HttpStatus.BAD_REQUEST);
  }
}

export class LocaleResolutionFailedException extends HttpException {
  constructor(reason: string) {
    super(`Locale resolution failed: ${reason}`, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
