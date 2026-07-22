import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RoleCreatedEvent, RoleUpdatedEvent, RoleDeletedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageRoles {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async create(name: string, description: string | undefined, correlationId: string) {
    const role = await prisma.role.create({
      data: { name, description, isSystem: false }
    });
    this.eventEmitter.emit('role.created', new RoleCreatedEvent(correlationId, role.id));
    return role;
  }

  async list() {
    return prisma.role.findMany();
  }

  async update(id: string, name: string | undefined, description: string | undefined, correlationId: string) {
    const role = await prisma.role.update({
      where: { id },
      data: { name, description }
    });
    this.eventEmitter.emit('role.updated', new RoleUpdatedEvent(correlationId, role.id));
    return role;
  }

  async delete(id: string, correlationId: string) {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException();
    if (role.isSystem) throw new Error('Cannot delete system roles');

    await prisma.role.delete({ where: { id } });
    this.eventEmitter.emit('role.deleted', new RoleDeletedEvent(correlationId, id));
  }
}
