import { BrandState } from './ValueObjects';

export class BrandLifecycle {
  public canTransition(from: BrandState, to: BrandState): boolean {
    if (from === BrandState.Active && to === BrandState.Archived) return true;
    if (from === BrandState.Archived && to === BrandState.Active) return true;
    return false;
  }
}
