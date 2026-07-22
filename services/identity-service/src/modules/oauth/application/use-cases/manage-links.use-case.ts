import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ExternalIdentityLinkedEvent, ExternalIdentityUnlinkedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageLinks {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async getProviders() {
    return prisma.providerConfiguration.findMany({
      where: { isActive: true },
      select: { provider: true, discoveryUrl: true, scopes: true }
    });
  }

  async linkProvider(userId: string, provider: string, authCode: string, correlationId: string) {
    // In reality, exchange authCode for tokens and get the sub.
    const mockExternalSub = `ext_${crypto.randomUUID().substring(0,8)}`;
    
    await prisma.externalIdentity.create({
      data: {
        userId,
        provider: provider.toUpperCase(),
        providerId: mockExternalSub
      }
    });

    this.eventEmitter.emit('oauth.linked', new ExternalIdentityLinkedEvent(correlationId, userId, provider.toUpperCase()));
  }

  async unlinkProvider(userId: string, provider: string, correlationId: string) {
    const identity = await prisma.externalIdentity.findFirst({
      where: { userId, provider: provider.toUpperCase() }
    });

    if (!identity) throw new NotFoundException('Provider not linked');

    await prisma.externalIdentity.delete({ where: { id: identity.id } });

    this.eventEmitter.emit('oauth.unlinked', new ExternalIdentityUnlinkedEvent(correlationId, userId, provider.toUpperCase()));
  }
}
