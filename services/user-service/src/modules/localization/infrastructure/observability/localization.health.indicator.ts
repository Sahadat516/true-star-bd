import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../../application/repositories/localization.repository.interface';

@Injectable()
export class LocalizationHealthIndicator {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}

  async isHealthy(): Promise<boolean> {
    try {
      await this.repo.exists('00000000-0000-0000-0000-000000000000');
      return true;
    } catch (e) {
      return false;
    }
  }
}
