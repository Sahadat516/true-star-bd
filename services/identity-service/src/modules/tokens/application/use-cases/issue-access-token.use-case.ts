import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';

@Injectable()
export class IssueAccessToken {
  constructor(private readonly jwtService: JwtService) {}

  async execute(userId: string, claims: any = {}): Promise<{ token: string; jti: string; expiresAt: Date }> {
    const jti = crypto.randomUUID();
    const payload = {
      sub: userId,
      jti,
      ...claims
    };
    
    // Abstracted ES256 signing via JwtService
    const token = await this.jwtService.signAsync(payload, {
      expiresIn: '15m', // Short-lived
      algorithm: 'ES256'
    });

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    return { token, jti, expiresAt };
  }
}
