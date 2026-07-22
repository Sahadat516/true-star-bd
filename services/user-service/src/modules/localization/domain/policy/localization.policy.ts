export interface LocalizationPolicy {
  validate(payload: any): void;
  resolveLocale(userId: string, requestedLocale?: string): string;
}

export interface ILocaleResolver {
  resolve(userId: string, requestedLocale?: string): Promise<any>;
}
