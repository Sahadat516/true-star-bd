import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuthorizationSucceededEvent, AuthorizationDeniedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class PolicyEngine {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async check(userId: string, resource: string, action: string, context: Record<string, any>, correlationId: string): Promise<boolean> {
    // 1. Load User Roles & Permissions
    const userAssignments = await prisma.userRole.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    });

    const hasRbacPermission = userAssignments.some(assignment => 
      assignment.role.permissions.some(p => 
        (p.permission.resource === resource || p.permission.resource === '*') && 
        (p.permission.action === action || p.permission.action === '*')
      )
    );

    // Default Deny
    if (!hasRbacPermission) {
      this.eventEmitter.emit('authz.denied', new AuthorizationDeniedEvent(correlationId, userId, resource, action, 'RBAC_DENY'));
      return false;
    }

    // 2. Load ABAC Policies
    const policies = await prisma.policy.findMany({
      orderBy: { priority: 'desc' }
    });

    // 3. Evaluate Policies
    for (const policy of policies) {
      const condition = policy.condition as Record<string, any>;
      
      let match = true;
      for (const [key, expectedValue] of Object.entries(condition)) {
        if (context[key] !== expectedValue) {
          match = false;
          break;
        }
      }

      if (match) {
        if (policy.effect === 'DENY') {
          this.eventEmitter.emit('authz.denied', new AuthorizationDeniedEvent(correlationId, userId, resource, action, `POLICY_DENY_${policy.id}`));
          return false; // Explicit Deny overrides all
        }
      }
    }

    // 4. Success
    this.eventEmitter.emit('authz.succeeded', new AuthorizationSucceededEvent(correlationId, userId, resource, action));
    return true;
  }
  
  async checkBatch(userId: string, checks: { resource: string, action: string, attributes?: Record<string, any> }[], correlationId: string): Promise<boolean[]> {
    const results = [];
    for (const check of checks) {
      results.push(await this.check(userId, check.resource, check.action, check.attributes || {}, correlationId));
    }
    return results;
  }
}
