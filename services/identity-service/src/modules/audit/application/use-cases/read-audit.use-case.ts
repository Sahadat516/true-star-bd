import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class ReadAudit {
  async getEvents(limit: number = 50, offset: number = 0) {
    return prisma.auditEvent.findMany({
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' }
    });
  }

  async getEventById(id: string) {
    const event = await prisma.auditEvent.findUnique({ where: { id } });
    if (!event) throw new NotFoundException();
    return event;
  }

  async getTrail(actorId: string) {
    return prisma.auditEvent.findMany({
      where: { actorId },
      orderBy: { createdAt: 'desc' }
    });
  }
}
