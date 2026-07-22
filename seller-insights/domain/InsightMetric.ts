import { MetricId } from './ValueObjects';
export class InsightMetric {
  public salesSummary: number = 0;
  public revenueSummary: number = 0;
  public storeHealthScore: number = 0;
  public trustIndicators: Record<string, any> = {};
  public growthIndicators: Record<string, any> = {};
  public operationalKPIs: Record<string, any> = {};

  constructor(public readonly id: MetricId) {}
}\n