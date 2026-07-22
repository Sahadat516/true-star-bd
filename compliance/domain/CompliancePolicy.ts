import { ComplianceRule, ComplianceEvaluation } from './ValueObjects';
import { ComplianceRuleViolation } from './ComplianceErrors';

export class CompliancePolicy {
  public evaluateRules(rules: ComplianceRule[], evaluations: ComplianceEvaluation[]): boolean {
    for (const evalResult of evaluations) {
      const rule = rules.find(r => r.ruleId === evalResult.ruleId);
      if (rule && rule.isCritical && !evalResult.isPassed) {
        throw new ComplianceRuleViolation(rule.ruleId);
      }
    }
    // Returns true if all evaluated conditions pass
    return evaluations.every(e => e.isPassed);
  }
}
