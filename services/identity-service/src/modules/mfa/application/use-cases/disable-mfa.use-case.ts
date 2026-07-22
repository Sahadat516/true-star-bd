import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { MfaDisabledEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class DisableMfa {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, methodId: string, correlationId: string): Promise<void> {
    const method = await prisma.mfaMethod.findUnique({ where: { id: methodId, userId } });
    if (!method || method.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid MFA method');
    }

    await prisma.mfaMethod.update({
      where: { id: method.id },
      data: { status: 'DISABLED', encryptedSecret: null } // Purge secret on disable
    });

    this.eventEmitter.emit('mfa.disabled', new MfaDisabledEvent(correlationId, userId, method.id));
  }
}
