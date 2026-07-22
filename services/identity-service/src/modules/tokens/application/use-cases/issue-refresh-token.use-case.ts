import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient(); // Inject PrismaService in production

@Injectable()
export class IssueRefreshToken {
  async execute(userId: string, familyId?: string): Promise<{ token: string; familyId: string }> {
    // Generate secure opaque token
    const rawToken = crypto.randomBytes(48).toString('base64url');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.$transaction(async (tx) => {
      if (!familyId) {
        const family = await tx.tokenFamily.create({ data: { userId } });
        familyId = family.id;
      }
      
      await tx.refreshToken.create({
        data: {
          tokenHash,
          familyId,
          userId,
          expiresAt,
        }
      });
    });

    return { token: rawToken, familyId: familyId! };
  }
}
