import { Injectable, Inject } from '@nestjs/common';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';

@Injectable()
export class VerifyPasswordUseCase {
  constructor(
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
  ) {}

  async execute(userId: string, plainText: string): Promise<boolean> {
    // 1. Fetch user's active password credential
    // 2. const isValid = await this.hashProvider.verify(plainText, credential.hash);
    // 3. if (isValid && this.hashProvider.needsRehash(credential.hash)) {
    //      // Trigger async rehash and save
    //    }
    // 4. Return isValid
    throw new Error('Not implemented: Requires integration with CredentialRepository');
  }
}
