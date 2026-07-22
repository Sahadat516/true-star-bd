import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class PreferenceMetricsService {
  private readonly logger = new Logger(PreferenceMetricsService.name);

  recordRead(latencyMs: number, cacheHit: boolean) {
    // In production, this pushes to Prometheus/Datadog
    this.logger.log(JSON.stringify({ event: 'PREFERENCE_READ', latencyMs, cacheHit }));
  }

  recordWrite(latencyMs: number) {
    this.logger.log(JSON.stringify({ event: 'PREFERENCE_WRITE', latencyMs }));
  }

  recordValidationFailure(reason: string) {
    this.logger.warn(JSON.stringify({ event: 'PREFERENCE_VALIDATION_FAILURE', reason }));
  }
}
