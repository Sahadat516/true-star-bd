import { Injectable } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../../application/repositories/preferences.repository.interface';
import { Inject } from '@nestjs/common';

@Injectable()
export class PreferenceHealthIndicator {
  constructor(@Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository) {}

  async isHealthy(): Promise<boolean> {
    try {
      // Light ping to DB
      await this.repo.exists('00000000-0000-0000-0000-000000000000');
      return true;
    } catch (e) {
      return false;
    }
  }
}
