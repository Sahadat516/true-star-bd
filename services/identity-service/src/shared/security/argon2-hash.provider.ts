import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { IHashProvider, HashOptions } from './hash-provider.interface';
import { timingSafeEqual } from 'crypto';

@Injectable()
export class Argon2HashProvider implements IHashProvider {
  // Configured securely according to OWASP guidelines
  private readonly defaultOptions = {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4,
  };

  async hash(plainText: string, options?: HashOptions): Promise<string> {
    return argon2.hash(plainText, { ...this.defaultOptions, ...options });
  }

  async verify(plainText: string, hash: string): Promise<boolean> {
    try {
      // Argon2's verify employs constant-time comparison internally
      return await argon2.verify(hash, plainText);
    } catch (error) {
      return false;
    }
  }

  needsRehash(hash: string, options?: HashOptions): boolean {
    const opts = { ...this.defaultOptions, ...options };
    return argon2.needsRehash(hash, opts);
  }
}
