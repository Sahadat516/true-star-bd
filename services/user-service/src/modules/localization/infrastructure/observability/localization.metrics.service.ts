import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LocalizationMetricsService {
  private readonly logger = new Logger(LocalizationMetricsService.name);

  recordRead(latencyMs: number, cacheHit: boolean) {
    this.logger.log(JSON.stringify({ event: 'LOCALIZATION_READ', latencyMs, cacheHit }));
  }

  recordWrite(latencyMs: number) {
    this.logger.log(JSON.stringify({ event: 'LOCALIZATION_WRITE', latencyMs }));
  }

  recordValidationFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'LOCALIZATION_VALIDATION_FAILURE', reason }));
  }
  
  recordPolicyFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'LOCALIZATION_POLICY_FAILURE', reason }));
  }
}
