export interface LoggerContext {
  requestId?: string;
  correlationId?: string;
  userId?: string;
  tenantId?: string;
}

export interface LoggerProvider {
  debug(message: string, context?: LoggerContext, meta?: Record<string, any>): void;
  info(message: string, context?: LoggerContext, meta?: Record<string, any>): void;
  warn(message: string, context?: LoggerContext, meta?: Record<string, any>): void;
  error(message: string, error?: Error, context?: LoggerContext, meta?: Record<string, any>): void;
}

export class EnterpriseLogger implements LoggerProvider {
  private readonly serviceName: string;

  constructor(serviceName: string) {
    this.serviceName = serviceName;
  }

  private format(level: string, message: string, context?: LoggerContext, meta?: Record<string, any>, error?: Error) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      service: this.serviceName,
      message,
      ...context,
      ...meta,
      ...(error && { error: error.message, stack: error.stack }),
    });
  }

  debug(message: string, context?: LoggerContext, meta?: Record<string, any>) {
    console.debug(this.format('DEBUG', message, context, meta));
  }

  info(message: string, context?: LoggerContext, meta?: Record<string, any>) {
    console.info(this.format('INFO', message, context, meta));
  }

  warn(message: string, context?: LoggerContext, meta?: Record<string, any>) {
    console.warn(this.format('WARN', message, context, meta));
  }

  error(message: string, error?: Error, context?: LoggerContext, meta?: Record<string, any>) {
    console.error(this.format('ERROR', message, context, meta, error));
  }
}
