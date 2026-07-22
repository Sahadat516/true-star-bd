import { ReportId } from './ValueObjects';
export class InsightReport {
  constructor(
    public readonly id: ReportId,
    public title: string,
    public summary: string,
    public generatedAt: Date = new Date()
  ) {}
}\n