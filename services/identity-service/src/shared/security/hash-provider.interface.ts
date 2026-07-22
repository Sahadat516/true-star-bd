export interface HashOptions {
  memoryCost?: number;
  timeCost?: number;
  parallelism?: number;
}

export interface IHashProvider {
  hash(plainText: string, options?: HashOptions): Promise<string>;
  verify(plainText: string, hash: string): Promise<boolean>;
  needsRehash(hash: string, options?: HashOptions): boolean;
}
