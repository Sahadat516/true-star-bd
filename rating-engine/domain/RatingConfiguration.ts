import { RatingWeight } from './RatingWeight';
export class RatingConfiguration {
  constructor(
    public readonly activeWeight: RatingWeight,
    public readonly minimumRating: number = 1,
    public readonly maximumRating: number = 5
  ) {}
}\n