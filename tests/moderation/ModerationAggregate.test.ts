import { ModerationAggregate } from '../../moderation/domain/ModerationAggregate';
import { ModerationCase, ModerationState } from '../../moderation/domain/ModerationCase';
import { ModerationId, TargetReference } from '../../moderation/domain/ValueObjects';
import { ModerationAlreadyCompleted } from '../../moderation/domain/ModerationErrors';

describe('ModerationAggregate', () => {
  it('should process decision and change state', () => {
    const modCase = new ModerationCase(new ModerationId('m1'), new TargetReference('t1'), 'Spam');
    const aggregate = new ModerationAggregate(modCase);
    
    aggregate.startReview();
    expect(aggregate.modCase.state).toBe(ModerationState.IN_REVIEW);
    
    aggregate.submitDecision('mod1', 'REJECT', 'Confirmed spam');
    expect(aggregate.modCase.state).toBe(ModerationState.REJECTED);
  });
  
  it('should throw if decision submitted on terminal state', () => {
    const modCase = new ModerationCase(new ModerationId('m1'), new TargetReference('t1'), 'Spam');
    const aggregate = new ModerationAggregate(modCase);
    aggregate.submitDecision('mod1', 'APPROVE', 'Looks good');
    
    expect(() => {
      aggregate.submitDecision('mod2', 'REJECT', 'Wait, it is spam');
    }).toThrow(ModerationAlreadyCompleted);
  });
});\n