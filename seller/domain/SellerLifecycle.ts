import { SellerStatusCode } from './ValueObjects';

export class SellerLifecycle {
  private static allowedTransitions: Record<SellerStatusCode, SellerStatusCode[]> = {
    [SellerStatusCode.Draft]: [SellerStatusCode.PendingActivation, SellerStatusCode.Closed],
    [SellerStatusCode.PendingActivation]: [SellerStatusCode.Active, SellerStatusCode.Closed],
    [SellerStatusCode.Active]: [SellerStatusCode.Suspended, SellerStatusCode.Restricted, SellerStatusCode.Closed],
    [SellerStatusCode.Suspended]: [SellerStatusCode.Active, SellerStatusCode.Closed],
    [SellerStatusCode.Restricted]: [SellerStatusCode.Active, SellerStatusCode.Suspended, SellerStatusCode.Closed],
    [SellerStatusCode.Closed]: [SellerStatusCode.Archived],
    [SellerStatusCode.Archived]: [] // Terminal state
  };

  public static canTransition(from: SellerStatusCode, to: SellerStatusCode): boolean {
    const transitions = this.allowedTransitions[from];
    return transitions ? transitions.includes(to) : false;
  }
}
