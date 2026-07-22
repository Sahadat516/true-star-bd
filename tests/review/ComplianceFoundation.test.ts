import { ComplianceAggregate } from '../../compliance/domain/ComplianceAggregate';
import { ComplianceRule, ComplianceEvaluation, ComplianceState } from '../../compliance/domain/ValueObjects';
import { ComplianceRuleViolation } from '../../compliance/domain/ComplianceErrors';

describe('Compliance Domain Engine', () => {
  it('evaluates passing compliance conditions', () => {
    const agg = new ComplianceAggregate('c1', 'ref1');
    agg.rules = [new ComplianceRule('rule1', 'AML_01', 'AML check')];
    
    const evalResult = new ComplianceEvaluation('rule1', true, 'Clear');
    agg.evaluate([evalResult], 'system', 'trace');
    
    expect(agg.state).toBe(ComplianceState.Passed);
    expect(agg.history.length).toBe(1);
  });

  it('fails immediately on critical rule violation', () => {
    const agg = new ComplianceAggregate('c1', 'ref1');
    agg.rules = [new ComplianceRule('rule-99', 'KYC_01', 'Face mismatch', true)]; // true = critical
    
    const evalResult = new ComplianceEvaluation('rule-99', false, 'Failed facial similarity');
    agg.evaluate([evalResult], 'system', 'trace');
    
    expect(agg.state).toBe(ComplianceState.Failed);
    expect(agg.decision?.reason).toContain('rule-99');
  });
});
