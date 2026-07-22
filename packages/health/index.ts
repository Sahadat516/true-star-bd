export interface HealthStatus { status: 'ok' | 'degraded' | 'down'; timestamp: string; }
export class HealthManager {
  checkDb(): HealthStatus { return { status: 'ok', timestamp: new Date().toISOString() }; }
  checkRedis(): HealthStatus { return { status: 'ok', timestamp: new Date().toISOString() }; }
  checkKafka(): HealthStatus { return { status: 'ok', timestamp: new Date().toISOString() }; }
}
