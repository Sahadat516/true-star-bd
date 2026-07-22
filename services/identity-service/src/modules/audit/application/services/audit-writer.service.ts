import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { OnEvent } from '@nestjs/event-emitter';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

@Injectable()
export class AuditWriterService {
  private generateSignature(payload: any): string {
    // Append-only tamper evidence: Hash payload + system salt
    const secret = process.env.AUDIT_SALT || 'default-audit-salt-for-integrity';
    return crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
  }

  // Generic Event Listener catching all domain events via wildcard (or specific events)
  @OnEvent('*.started')
  @OnEvent('*.completed')
  @OnEvent('*.denied')
  @OnEvent('*.succeeded')
  @OnEvent('*.failed')
  @OnEvent('*.created')
  @OnEvent('*.updated')
  @OnEvent('*.deleted')
  @OnEvent('*.linked')
  @OnEvent('*.unlinked')
  async handleDomainEvent(event: any) {
    // We infer action from constructor name (e.g. PasskeyRegisteredEvent -> PASSKEY_REGISTERED)
    const action = event.constructor.name.replace('Event', '').replace(/([A-Z])/g, '_$1').toUpperCase().substring(1);
    
    // Fallback parsing for unknown schemas
    const userId = event.userId || null;
    const resource = event.resource || event.provider || event.methodId || 'SYSTEM';
    
    const record = {
      actorId: userId,
      action: action,
      resource: resource,
      resourceId: event.correlationId || null,
      status: action.includes('DENIED') || action.includes('FAILED') ? 'FAILURE' : 'SUCCESS',
      metadata: event,
    };

    await prisma.auditEvent.create({
      data: {
        ...record,
        signature: this.generateSignature(record)
      }
    });
  }

  async verifyIntegrity(eventId: string): Promise<boolean> {
    const event = await prisma.auditEvent.findUnique({ where: { id: eventId } });
    if (!event) return false;
    
    const record = {
      actorId: event.actorId,
      action: event.action,
      resource: event.resource,
      resourceId: event.resourceId,
      status: event.status,
      metadata: event.metadata,
    };
    
    const expectedSignature = this.generateSignature(record);
    return expectedSignature === event.signature;
  }
}
