import { z } from 'zod';

export const GlobalEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(3000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type GlobalEnv = z.infer<typeof GlobalEnvSchema>;

export const validateEnv = <T extends z.ZodTypeAny>(schema: T, env: Record<string, any>): z.infer<T> => {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.format());
    process.exit(1);
  }
  return parsed.data;
};

export class ConfigService<T extends z.ZodTypeAny> {
  public readonly env: z.infer<T>;
  
  constructor(schema: T, envMap: Record<string, any> = process.env) {
    this.env = validateEnv(schema, envMap);
  }

  get<K extends keyof z.infer<T>>(key: K): z.infer<T>[K] {
    return this.env[key];
  }
}
