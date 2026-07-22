import { SeoState } from './ValueObjects';

export class SeoLifecycle {
  public canTransition(from: SeoState, to: SeoState): boolean {
    if (from === SeoState.Active && to === SeoState.Archived) return true;
    if (from === SeoState.Archived && to === SeoState.Active) return true;
    return false;
  }
}
