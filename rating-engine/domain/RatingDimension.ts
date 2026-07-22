import { DimensionReference } from './ValueObjects';
export class RatingDimension {
  constructor(
    public readonly reference: DimensionReference,
    public readonly communication: number,
    public readonly delivery: number,
    public readonly productAccuracy: number,
    public readonly support: number
  ) {}
}\n