import { Injectable, Inject } from '@nestjs/common';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';
import { PasswordPolicy } from '../../domain/policies/password.policy';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
    private readonly passwordPolicy: PasswordPolicy,
  ) {}

  async execute(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    // 1. Fetch current password hash from repository
    // 2. Verify current password via this.hashProvider.verify()
    // 3. Validate newPassword via this.passwordPolicy.validate()
    // 4. Fetch password history to prevent reuse
    // 5. Hash new password via this.hashProvider.hash()
    // 6. Save new hash and update history
    throw new Error('Not implemented: Requires integration with CredentialRepository');
  }
}
