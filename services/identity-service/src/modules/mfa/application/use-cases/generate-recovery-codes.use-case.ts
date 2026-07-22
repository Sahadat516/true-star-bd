import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { RecoveryCodesGeneratedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class GenerateRecoveryCodes {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string): Promise<string[]> {
    const rawCodes: string[] = [];
    const hashData: any[] = [];
    const batchId = crypto.randomUUID();

    for (let i = 0; i < 10; i++) {
      // 10 chars, visually distinct (remove O, 0, l, 1, etc. in real app, simplified here)
      const code = crypto.randomBytes(6).toString('hex').toUpperCase();
      rawCodes.push(code);
      hashData.push({
        userId,
        batchId,
        codeHash: crypto.createHash('sha256').update(code).digest('hex')
      });
    }

    await prisma.$transaction(async (tx) => {
      // Revoke old codes
      await tx.recoveryCode.updateMany({
        where: { userId, isRevoked: false, usedAt: null },
        data: { isRevoked: true }
      });
      // Store new codes
      await tx.recoveryCode.createMany({ data: hashData });
    });

    this.eventEmitter.emit('mfa.recovery_codes_generated', new RecoveryCodesGeneratedEvent(correlationId, userId, batchId));

    return rawCodes; // ONLY returned once
  }
}
