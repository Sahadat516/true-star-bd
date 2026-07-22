import { SellerOperationalStatus, SellerVisibility, SellerStatusCode, SellerFlag } from './ValueObjects';
import { StatusConflict, VisibilityPolicyViolation } from './SellerErrors';

export class SellerStatusHistory {
  constructor(
    public readonly id: string,
    public readonly sellerId: string,
    public readonly type: 'STATUS' | 'VISIBILITY' | 'FLAG',
    public readonly oldValue: string,
    public readonly newValue: string,
    public readonly actor: string,
    public readonly reason: string,
    public readonly correlationId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

export class SellerStatusPolicy {
  public validateUpdate(lifecycle: SellerStatusCode, newStatus: SellerOperationalStatus): void {
    if ((lifecycle === SellerStatusCode.Suspended || lifecycle === SellerStatusCode.Closed) && newStatus === SellerOperationalStatus.Online) {
      throw new StatusConflict();
    }
  }
}

export class SellerVisibilityPolicy {
  public validateVisibility(lifecycle: SellerStatusCode, newVisibility: SellerVisibility, flags: Set<SellerFlag>): void {
    if (flags.has('MANUAL_HIDDEN_OVERRIDE') && newVisibility === SellerVisibility.Visible) {
      throw new VisibilityPolicyViolation('Manual admin override active. Cannot set to Visible.');
    }
    if (lifecycle !== SellerStatusCode.Active && newVisibility === SellerVisibility.Featured) {
      throw new VisibilityPolicyViolation('Only Active sellers can be Featured.');
    }
  }
}

export class SellerFlagRegistry {
  private flags: Set<SellerFlag> = new Set();
  public addFlag(flag: SellerFlag): void { this.flags.add(flag); }
  public removeFlag(flag: SellerFlag): void { this.flags.delete(flag); }
  public hasFlag(flag: SellerFlag): boolean { return this.flags.has(flag); }
  public getAll(): Set<SellerFlag> { return new Set(this.flags); }
}

export class SellerAvailabilityService {
  public resolveAvailability(status: SellerOperationalStatus, visibility: SellerVisibility, lifecycle: SellerStatusCode): boolean {
    if (lifecycle !== SellerStatusCode.Active) return false;
    if (status !== SellerOperationalStatus.Online) return false;
    if (visibility === SellerVisibility.Hidden || visibility === SellerVisibility.UnderReview) return false;
    
    return true;
  }
}

export class SellerHealthIndicator {
  public isHealthy(lifecycle: SellerStatusCode, status: SellerOperationalStatus): boolean {
    return lifecycle === SellerStatusCode.Active && status === SellerOperationalStatus.Online;
  }
}
