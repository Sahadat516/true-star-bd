import { ValidationId, RuleSetId } from './ValueObjects';
import { RuleSet } from './RuleSet';
import { ValidationContext } from './ValidationContext';
import { ValidationPipeline } from './ValidationPipeline';
import { ValidationReport } from './ValidationReport';
import { PublishReadiness } from './PublishReadiness';
import { ValidationLifecycle } from './ValidationLifecycle';
import { ValidationVersion } from './ValidationVersion';
import { ValidationService } from './ValidationService';
import { SeverityLevel } from './ValueObjects';

export class ValidationAggregate {
  public futureAIValidation: Record<string, any> = {};
  public futureMLScoring: Record<string, any> = {};
  public futureMarketplaceRules: Record<string, any> = {};

  constructor(
    public readonly id: ValidationId,
    public targetId: string,
    public ruleSet: RuleSet,
    public latestReport: ValidationReport | null = null,
    public isPublishReady: boolean = false,
    public lifecycle: ValidationLifecycle,
    public version: ValidationVersion,
    public isDeleted: boolean = false
  ) {}

  runValidation(context: ValidationContext) {
    const results = ValidationPipeline.execute(context, this.ruleSet);
    
    let blockers = 0;
    let warnings = 0;
    let failed = 0;

    for (const res of results) {
      if (!res.passed) {
        failed++;
        if (res.severity === SeverityLevel.BLOCKER) blockers++;
        if (res.severity === SeverityLevel.WARNING) warnings++;
      }
    }

    const summary = { total: results.length, passed: results.length - failed, failed, blockers, warnings };
    
    this.latestReport = new ValidationReport(
      new ValidationId('rep-' + Date.now()),
      this.targetId,
      results,
      summary
    );

    this.isPublishReady = PublishReadiness.evaluate(this.latestReport);
    this.version.increment();
  }
}\n