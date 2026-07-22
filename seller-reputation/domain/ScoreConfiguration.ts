export class ScoreConfiguration {
  constructor(
    public readonly ratingWeight: number,
    public readonly completionWeight: number,
    public readonly riskPenaltyWeight: number
  ) {}
}\n