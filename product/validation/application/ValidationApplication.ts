import { ValidationAggregate } from '../domain/ValidationAggregate';
import { ValidationRepository } from '../repository/ValidationRepository';
import { RuleSet } from '../domain/RuleSet';
import { ValidationRule } from '../domain/ValidationRule';
import { ValidationContext } from '../domain/ValidationContext';
import { ValidationId, RuleSetId, RuleId, SeverityLevel } from '../domain/ValueObjects';
import { ValidationLifecycle } from '../domain/ValidationLifecycle';
import { ValidationVersion } from '../domain/ValidationVersion';

export class ValidationApplication {
  constructor(private readonly repository: ValidationRepository) {}

  async createRuleSet(name: string, rulesData: any[]): Promise<RuleSet> {
    const rules = rulesData.map(r => new ValidationRule(
      new RuleId(r.id), r.name, r.fieldPath, r.condition, r.expectedValue, r.severity as SeverityLevel, r.dependencies.map((d: string) => new RuleId(d))
    ));
    return new RuleSet(new RuleSetId('set-' + Date.now()), name, rules);
  }

  async validateProduct(targetId: string, payload: any, ruleSet: RuleSet): Promise<ValidationAggregate> {
    let aggregate = await this.repository.findByTargetId(targetId);
    
    if (!aggregate) {
      aggregate = new ValidationAggregate(
        new ValidationId('val-' + Date.now()),
        targetId,
        ruleSet,
        null,
        false,
        new ValidationLifecycle(),
        new ValidationVersion()
      );
    } else {
      aggregate.ruleSet = ruleSet;
    }

    const context = new ValidationContext(targetId, 'PRODUCT', payload);
    aggregate.runValidation(context);

    await this.repository.save(aggregate);
    // emit ValidationCompleted, ValidationReportGenerated
    return aggregate;
  }

  async getValidationReport(targetId: string) {
    const aggregate = await this.repository.findByTargetId(targetId);
    return aggregate ? aggregate.latestReport : null;
  }
}\n