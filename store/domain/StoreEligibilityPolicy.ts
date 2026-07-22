import { SellerStoreLimitReached } from './StoreErrors';

export class StoreEligibilityPolicy {
  // Release 1 Business Rule: One active store per seller
  // Future: limit will scale dynamically based on Seller subscription tier
  public evaluateStoreLimit(currentActiveStoresCount: number, limit: number = 1): void {
    if (currentActiveStoresCount >= limit) {
      throw new SellerStoreLimitReached();
    }
  }
}
