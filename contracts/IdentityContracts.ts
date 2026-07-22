export interface UserReference {
  userId: string;
  status: string;
  email?: string;
}

export interface IdentityLookupContract {
  getUserById(userId: string): Promise<UserReference | null>;
}

export interface UserStatusContract {
  isEligibleForSelling(userId: string): Promise<boolean>;
}

export interface OwnershipValidationContract {
  validateOwnership(userId: string, sellerId: string): Promise<boolean>;
}
