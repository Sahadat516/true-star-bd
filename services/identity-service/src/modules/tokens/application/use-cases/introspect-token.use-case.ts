import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class IntrospectToken {
  constructor(private readonly jwtService: JwtService) {}

  async execute(accessToken: string): Promise<{ active: boolean; claims?: any }> {
    try {
      // Will throw if signature is bad or expired
      const payload = await this.jwtService.verifyAsync(accessToken);
      
      // Check blacklist
      const revoked = await prisma.revokedToken.findUnique({ where: { jti: payload.jti } });
      if (revoked) {
        return { active: false };
      }

      return { active: true, claims: payload };
    } catch (e) {
      return { active: false };
    }
  }
}
