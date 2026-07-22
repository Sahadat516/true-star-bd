import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class TokenService {
  /**
   * Generates a cryptographically secure random token (e.g. 32 bytes hex)
   */
  generateSecureToken(byteLength = 32): string {
    return crypto.randomBytes(byteLength).toString('hex');
  }

  /**
   * Generates a fast cryptographic hash of the token for storage using SHA-256
   */
  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Constant-time comparison to prevent timing attacks
   */
  verifyToken(providedToken: string, storedHash: string): boolean {
    const providedHash = this.hashToken(providedToken);
    
    const buf1 = Buffer.from(providedHash, 'utf8');
    const buf2 = Buffer.from(storedHash, 'utf8');

    if (buf1.length !== buf2.length) {
      return false;
    }

    return crypto.timingSafeEqual(buf1, buf2);
  }
}
