import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { 
  RiskAssessmentStartedEvent, 
  RiskAssessmentCompletedEvent, 
  RiskChallengeRequiredEvent, 
  RiskDeniedEvent 
} from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RiskEngine {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async evaluate(userId: string | undefined, context: Record<string, any>, correlationId: string) {
    this.eventEmitter.emit('risk.started', new RiskAssessmentStartedEvent(correlationId, userId, context));

    let finalAction = 'ALLOW';
    let totalScore = 0;
    const reasons: string[] = [];

    // 1. Gather historical signals (e.g., recent failed logins from this IP)
    // In a real environment, this queries Redis or an analytics DB.
    // We mock basic signal logic based on the passed context.
    if (context.isNewIp) {
      totalScore += 30;
      reasons.push('NEW_IP_ADDRESS');
    }
    if (context.isNewDevice) {
      totalScore += 20;
      reasons.push('NEW_DEVICE');
    }
    if (context.impossibleTravel) {
      totalScore += 80;
      reasons.push('IMPOSSIBLE_TRAVEL');
    }

    // 2. Evaluate Dynamic Policies
    const policies = await prisma.riskPolicy.findMany({
      where: { isActive: true },
      orderBy: { priority: 'desc' }
    });

    for (const policy of policies) {
      const condition = policy.condition as Record<string, any>;
      
      let match = true;
      for (const [key, value] of Object.entries(condition)) {
        if (context[key] !== value) {
          match = false;
          break;
        }
      }

      if (match) {
        if (policy.action === 'DENY') {
          finalAction = 'DENY';
          reasons.push(`POLICY_DENY_${policy.id}`);
          break; // Hard deny stops evaluation
        } else if (policy.action === 'CHALLENGE' && finalAction !== 'DENY') {
          finalAction = 'CHALLENGE';
          reasons.push(`POLICY_CHALLENGE_${policy.id}`);
        }
      }
    }

    // 3. Fallback heuristic scoring
    if (finalAction !== 'DENY') {
      if (totalScore >= 80) finalAction = 'DENY';
      else if (totalScore >= 40) finalAction = 'CHALLENGE';
    }

    // 4. Persist Assessment
    const assessment = await prisma.riskAssessment.create({
      data: {
        userId,
        action: finalAction,
        score: totalScore,
        reasons,
        context
      }
    });

    this.eventEmitter.emit('risk.completed', new RiskAssessmentCompletedEvent(correlationId, assessment.id, finalAction, totalScore));

    if (finalAction === 'DENY') {
      this.eventEmitter.emit('risk.denied', new RiskDeniedEvent(correlationId, userId, reasons));
    } else if (finalAction === 'CHALLENGE') {
      this.eventEmitter.emit('risk.challenge_required', new RiskChallengeRequiredEvent(correlationId, userId, reasons));
    }

    return assessment;
  }
}
