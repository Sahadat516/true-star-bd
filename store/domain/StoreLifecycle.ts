import { StoreState } from './ValueObjects';
import { InvalidStoreState } from './StoreErrors';

export class StoreLifecycle {
  private allowedTransitions = new Map<StoreState, Set<StoreState>>([
    [StoreState.Draft, new Set([StoreState.PendingActivation, StoreState.Archived])],
    [StoreState.PendingActivation, new Set([StoreState.Active, StoreState.Suspended])],
    [StoreState.Active, new Set([StoreState.Suspended, StoreState.Hidden, StoreState.Closed])],
    [StoreState.Hidden, new Set([StoreState.Active, StoreState.Closed])],
    [StoreState.Suspended, new Set([StoreState.Active, StoreState.Closed])],
    [StoreState.Closed, new Set([StoreState.Archived])],
    [StoreState.Archived, new Set([StoreState.Draft])] // restore
  ]);

  public canTransition(from: StoreState, to: StoreState): boolean {
    const allowed = this.allowedTransitions.get(from);
    return allowed ? allowed.has(to) : false;
  }

  public validateTransition(from: StoreState, to: StoreState): void {
    if (!this.canTransition(from, to)) throw new InvalidStoreState();
  }
}
