export interface EncryptionProvider {
  encrypt(text: string): Promise<string>;
  decrypt(hash: string): Promise<string>;
}

export interface HashProvider {
  hash(plainText: string): Promise<string>;
  compare(plainText: string, hash: string): Promise<boolean>;
}

export interface JwtProvider {
  sign(payload: Record<string, any>, expiresIn?: string | number): string;
  verify<T>(token: string): T;
  decode<T>(token: string): T | null;
}

export interface SecretProvider {
  getSecret(key: string): Promise<string>;
}
