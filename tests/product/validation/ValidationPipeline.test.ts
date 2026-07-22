import { ValidationPipeline } from '../../product/validation/domain/ValidationPipeline';
import { RuleSet } from '../../product/validation/domain/RuleSet';
import { ValidationRule } from '../../product/validation/domain/ValidationRule';
import { ValidationContext } from '../../product/validation/domain/ValidationContext';
import { RuleSetId, RuleId, SeverityLevel } from '../../product/validation/domain/ValueObjects';
import { ValidationPolicy } from '../../product/validation/domain/ValidationPolicy';
import { RuleDependencyViolation } from '../../product/validation/domain/ValidationErrors';

describe('ValidationPipeline', () => {
  it('should detect missing rule dependencies', () => {
    const rule1 = new ValidationRule(new RuleId('r1'), 'Has Title', 'title', 'EXISTS', true, SeverityLevel.BLOCKER, [new RuleId('missing_rule')]);
    const ruleSet = new RuleSet(new RuleSetId('set1'), 'Basic', [rule1]);
    const context = new ValidationContext('prod1', 'PRODUCT', { title: 'Test' });

    expect(() => {
      ValidationPipeline.execute(context, ruleSet);
    }).toThrow(RuleDependencyViolation);
  });

  it('should generate valid result output', () => {
    const rule1 = new ValidationRule(new RuleId('r1'), 'Has Title', 'title', 'EXISTS', true, SeverityLevel.BLOCKER);
    const rule2 = new ValidationRule(new RuleId('r2'), 'Has Price', 'price', 'EXISTS', true, SeverityLevel.BLOCKER);
    const ruleSet = new RuleSet(new RuleSetId('set1'), 'Basic', [rule1, rule2]);
    const context = new ValidationContext('prod1', 'PRODUCT', { title: 'Test' }); // missing price

    const results = ValidationPipeline.execute(context, ruleSet);
    expect(results.length).toBe(2);
    expect(results[0].passed).toBe(true);
    expect(results[1].passed).toBe(false);
  });
});\n