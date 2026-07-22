import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { IssueRefreshToken } from './issue-refresh-token.use-case';
import { IssueAccessToken } from './issue-access-token.use-case';
import { RefreshReplayDetectedEvent, TokenRotatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RotateRefreshToken {
  constructor(
    private readonly issueRefreshToken: IssueRefreshToken,
    private readonly issueAccessToken: IssueAccessToken,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(rawToken: string, correlationId: string): Promise<{ accessToken: string, refreshToken: string }> {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { family: true }
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    if (tokenRecord.family.isCompromised) {
      throw new UnauthorizedException('Token family compromised');
    }

    // REPLAY DETECTION
    if (tokenRecord.isUsed || tokenRecord.isRevoked) {
      // Someone is trying to use an old token. Compromise the entire family!
      await prisma.tokenFamily.update({
        where: { id: tokenRecord.familyId },
        data: { isCompromised: true }
      });
      // Revoke all tokens in family
      await prisma.refreshToken.updateMany({
        where: { familyId: tokenRecord.familyId },
        data: { isRevoked: true }
      });
      
      this.eventEmitter.emit('token.replay_detected', new RefreshReplayDetectedEvent(correlationId, tokenRecord.familyId, tokenRecord.userId));
      throw new UnauthorizedException('Token reuse detected. Family revoked.');
    }

    // Mark as used
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { isUsed: true }
    });

    // Issue new pair
    const newRefresh = await this.issueRefreshToken.execute(tokenRecord.userId, tokenRecord.familyId);
    const newAccess = await this.issueAccessToken.execute(tokenRecord.userId);

    this.eventEmitter.emit('token.rotated', new TokenRotatedEvent(correlationId, tokenRecord.id, newRefresh.token));

    return {
      accessToken: newAccess.token,
      refreshToken: newRefresh.token
    };
  }
}
