import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CompliancePolicyCreatedEvent, CompliancePolicyUpdatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageCompliance {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async createPolicy(dto: any, correlationId: string) {
    const policy = await prisma.compliancePolicy.create({ data: dto });
    this.eventEmitter.emit('compliance.policy_created', new CompliancePolicyCreatedEvent(correlationId, policy.id));
    return policy;
  }

  async listPolicies() {
    return prisma.compliancePolicy.findMany();
  }

  async updatePolicy(id: string, dto: any, correlationId: string) {
    const policy = await prisma.compliancePolicy.update({ where: { id }, data: dto });
    this.eventEmitter.emit('compliance.policy_updated', new CompliancePolicyUpdatedEvent(correlationId, policy.id));
    return policy;
  }
}
