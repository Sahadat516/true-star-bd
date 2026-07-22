import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RiskPolicyUpdatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageRiskPolicies {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async list() {
    return prisma.riskPolicy.findMany({ orderBy: { priority: 'desc' } });
  }

  async update(id: string, updates: any, correlationId: string) {
    const policy = await prisma.riskPolicy.findUnique({ where: { id } });
    if (!policy) throw new NotFoundException();

    const updated = await prisma.riskPolicy.update({
      where: { id },
      data: updates
    });

    this.eventEmitter.emit('risk.policy_updated', new RiskPolicyUpdatedEvent(correlationId, id));
    return updated;
  }

  async getAssessment(id: string) {
    const assessment = await prisma.riskAssessment.findUnique({ where: { id } });
    if (!assessment) throw new NotFoundException();
    return assessment;
  }
}
