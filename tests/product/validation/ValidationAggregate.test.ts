import { ValidationAggregate } from '../../product/validation/domain/ValidationAggregate';
import { RuleSet } from '../../product/validation/domain/RuleSet';
import { ValidationRule } from '../../product/validation/domain/ValidationRule';
import { ValidationContext } from '../../product/validation/domain/ValidationContext';
import { ValidationId, RuleSetId, RuleId, SeverityLevel } from '../../product/validation/domain/ValueObjects';
import { ValidationLifecycle } from '../../product/validation/domain/ValidationLifecycle';
import { ValidationVersion } from '../../product/validation/domain/ValidationVersion';

describe('ValidationAggregate', () => {
  it('should mark isPublishReady false if any blocker fails', () => {
    const rule1 = new ValidationRule(new RuleId('r1'), 'Has Price', 'price', 'EXISTS', true, SeverityLevel.BLOCKER);
    const ruleSet = new RuleSet(new RuleSetId('set1'), 'Basic', [rule1]);
    const aggregate = new ValidationAggregate(new ValidationId('v1'), 'prod1', ruleSet, null, false, new ValidationLifecycle(), new ValidationVersion());
    
    const context = new ValidationContext('prod1', 'PRODUCT', { title: 'Test' }); // Missing price
    aggregate.runValidation(context);

    expect(aggregate.latestReport).not.toBeNull();
    expect(aggregate.latestReport!.summary.blockers).toBe(1);
    expect(aggregate.isPublishReady).toBe(false);
  });
});\n