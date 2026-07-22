import { ModerationAggregate } from '../domain/ModerationAggregate';
import { ModerationRepository } from '../repository/ModerationRepository';
import { ModerationCase } from '../domain/ModerationCase';
import { ModerationId, TargetReference } from '../domain/ValueObjects';

export class ModerationApplication {
  constructor(private readonly repository: ModerationRepository) {}

  async createModerationCase(targetId: string, reason: string): Promise<ModerationAggregate> {
    const modCase = new ModerationCase(new ModerationId('mod-' + Date.now()), new TargetReference(targetId), reason);
    const aggregate = new ModerationAggregate(modCase);
    await this.repository.save(aggregate);
    // emit ModerationStarted
    return aggregate;
  }

  async submitModerationDecision(moderationId: string, moderatorId: string, action: 'APPROVE' | 'REJECT' | 'ESCALATE', notes: string): Promise<void> {
    const aggregate = await this.repository.findById(moderationId);
    if (!aggregate) throw new Error("Moderation case not found");

    aggregate.submitDecision(moderatorId, action, notes);
    await this.repository.save(aggregate);
    // emit ModerationCompleted
  }
}\n