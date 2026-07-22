import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DeviceRegisteredEvent, DeviceRecognizedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RegisterDevice {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, fingerprint: string, platform: string, type: string, correlationId: string): Promise<any> {
    const existing = await prisma.device.findUnique({ where: { fingerprint } });
    
    if (existing) {
      await prisma.device.update({
        where: { id: existing.id },
        data: { lastSeenAt: new Date() }
      });
      this.eventEmitter.emit('device.recognized', new DeviceRecognizedEvent(correlationId, existing.id));
      return existing;
    }

    const device = await prisma.device.create({
      data: { userId, fingerprint, platform, type, name: `${platform} Device` }
    });

    this.eventEmitter.emit('device.registered', new DeviceRegisteredEvent(correlationId, device.id, userId));
    return device;
  }
}
