import { ValidationContext } from './ValidationContext';
import { RuleSet } from './RuleSet';
import { ValidationResult } from './ValidationResult';
import { ValidationResultId, SeverityLevel } from './ValueObjects';
import { ValidationPolicy } from './ValidationPolicy';

export class ValidationPipeline {
  static execute(context: ValidationContext, ruleSet: RuleSet): ValidationResult[] {
    ValidationPolicy.validateDependencies(ruleSet.rules);
    
    // Naive execution simulation for the domain skeleton
    const results: ValidationResult[] = [];
    for (const rule of ruleSet.rules) {
      // simulate rule checking logic against context.payload
      const isPassed = context.payload[rule.fieldPath] !== undefined;
      results.push(new ValidationResult(
        new ValidationResultId('res-' + Date.now() + Math.random()),
        rule.id,
        isPassed,
        rule.severity,
        isPassed ? 'Passed' : `Failed: ${rule.name}`
      ));
    }
    return results;
  }
}\n