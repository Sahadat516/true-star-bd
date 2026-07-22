import { BenchmarkReference } from './ValueObjects';
export class BenchmarkProfile {
  constructor(
    public readonly reference: BenchmarkReference,
    public averageIndustryRating: number,
    public topPercentileThreshold: number
  ) {}
}\n