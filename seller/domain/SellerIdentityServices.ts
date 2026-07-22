import { IdentityLookupContract, UserStatusContract } from '../../contracts/IdentityContracts';
import { IdentityNotFound, UserNotEligible, OwnershipViolation } from './SellerErrors';

export class SellerUserReference {
  constructor(public readonly userId: string, public readonly status: string) {}
}

export class SellerOwnershipPolicy {
  public static ensureImmutable(existingUserId: string, newUserId: string): void {
    if (existingUserId !== newUserId) {
      throw new OwnershipViolation();
    }
  }
}

export class SellerIdentityValidator {
  constructor(private statusContract: UserStatusContract) {}
  
  async validateEligibility(userId: string): Promise<void> {
    const isEligible = await this.statusContract.isEligibleForSelling(userId);
    if (!isEligible) {
      throw new UserNotEligible();
    }
  }
}

export class SellerIdentityResolver {
  constructor(private lookupContract: IdentityLookupContract) {}
  
  async resolve(userId: string): Promise<SellerUserReference> {
    const user = await this.lookupContract.getUserById(userId);
    if (!user) {
      throw new IdentityNotFound();
    }
    return new SellerUserReference(user.userId, user.status);
  }
}

export class SellerIdentityService {
  constructor(
    private resolver: SellerIdentityResolver,
    private validator: SellerIdentityValidator
  ) {}

  async verifyIdentityAndEligibility(userId: string): Promise<SellerUserReference> {
    const reference = await this.resolver.resolve(userId);
    await this.validator.validateEligibility(userId);
    return reference;
  }
}
