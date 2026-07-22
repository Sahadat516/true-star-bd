import { VerificationAggregate } from '../../verification/domain/VerificationAggregate';
import { VerificationLevel, VerificationType, VerificationStatus } from '../../verification/domain/ValueObjects';
import { DecisionOutcome } from '../../verification/domain/VerificationDecision';

describe('Verification Domain Foundation', () => {
  it('creates a verification profile and initializes audit history', () => {
    const agg = VerificationAggregate.create('v1', 's1', VerificationType.Corporate, VerificationLevel.Level2_Identity, 'admin-uuid', 'trace-1');
    expect(agg.status).toBe(VerificationStatus.Draft);
    expect(agg.version).toBe(1);
    expect(agg.history.length).toBe(1);
    expect(agg.history[0].actor).toBe('admin-uuid');
  });

  it('submits for review, increments version, and emits event', () => {
    const agg = VerificationAggregate.create('v1', 's1', VerificationType.Corporate, VerificationLevel.Level2_Identity, 'seller', 'trace-1');
    agg.submit('seller', 'trace-2');
    
    expect(agg.status).toBe(VerificationStatus.Submitted);
    expect(agg.version).toBe(2);
    expect(agg.domainEvents[1].eventName).toBe('VerificationSubmitted');
  });

  it('applies approval decision correctly', () => {
    const agg = VerificationAggregate.create('v1', 's1', VerificationType.Corporate, VerificationLevel.Level2_Identity, 'seller', 'trace-1');
    agg.submit('seller', 'trace-2');
    
    agg.applyDecision({
      outcome: DecisionOutcome.Approve,
      reason: 'All submitted corporate documents are valid',
      decidedBy: 'compliance-officer-1',
      decidedAt: new Date()
    }, 'trace-3');

    expect(agg.status).toBe(VerificationStatus.Approved);
    expect(agg.version).toBe(3);
    expect(agg.history[2].reason).toBe('All submitted corporate documents are valid');
  });

  it('supports archiving / soft deletion', () => {
    const agg = VerificationAggregate.create('v1', 's1', VerificationType.Corporate, VerificationLevel.Level2_Identity, 'admin', 'trace-1');
    agg.archive('admin', 'trace-2');
    
    expect(agg.status).toBe(VerificationStatus.Archived);
    expect(agg.deletedAt).not.toBeNull();
  });
});
