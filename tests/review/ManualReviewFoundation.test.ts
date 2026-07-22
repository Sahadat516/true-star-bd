import { ReviewAggregate } from '../../manual-review/domain/ReviewAggregate';
import { ReviewDecision } from '../../manual-review/domain/ValueObjects';
import { ReviewAlreadyCompleted, InvalidAssignment } from '../../manual-review/domain/ReviewErrors';

describe('Manual Review Domain', () => {
  it('creates a case in Queued state', () => {
    const agg = ReviewAggregate.create('r1', 'c1', 'v1', 'actor', 'trace');
    expect(agg.state).toBe('Queued');
    expect(agg.version).toBe(1);
    expect(agg.history.length).toBe(1);
  });

  it('assigns a reviewer and updates state', () => {
    const agg = ReviewAggregate.create('r1', 'c1', 'v1', 'actor', 'trace');
    agg.assign('a1', 'reviewer-99', 'actor', 'trace');
    expect(agg.state).toBe('Assigned');
    expect(agg.assignment?.reviewerId).toBe('reviewer-99');
  });

  it('prevents decision without an assignment', () => {
    const agg = ReviewAggregate.create('r1', 'c1', 'v1', 'actor', 'trace');
    const decision = new ReviewDecision('Approve', 'Looks good', 'reviewer-99');
    expect(() => agg.submitDecision(decision, 'actor', 'trace')).toThrow(InvalidAssignment);
  });

  it('records decision and reaches terminal state', () => {
    const agg = ReviewAggregate.create('r1', 'c1', 'v1', 'actor', 'trace');
    agg.assign('a1', 'reviewer-99', 'actor', 'trace');
    
    const decision = new ReviewDecision('Reject', 'Fraud detected', 'reviewer-99');
    agg.submitDecision(decision, 'actor', 'trace');
    
    expect(agg.state).toBe('Rejected');
    expect(agg.decision?.outcome).toBe('Reject');
  });
});
