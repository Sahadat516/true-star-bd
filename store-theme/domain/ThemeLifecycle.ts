import { ThemeState } from './ValueObjects';

export class ThemeLifecycle {
  public canTransition(from: ThemeState, to: ThemeState): boolean {
    if (from === ThemeState.Draft && to === ThemeState.Active) return true;
    if (from === ThemeState.Draft && to === ThemeState.Archived) return true;
    if (from === ThemeState.Active && to === ThemeState.Archived) return true;
    if (from === ThemeState.Archived && to === ThemeState.Draft) return true;
    return false;
  }
}
