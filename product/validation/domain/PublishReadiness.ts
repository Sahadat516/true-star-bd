import { ValidationReport } from './ValidationReport';

export class PublishReadiness {
  static evaluate(report: ValidationReport): boolean {
    return report.summary.blockers === 0;
  }
}\n