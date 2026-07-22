import { Injectable, Inject } from '@nestjs/common';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';

@Injectable()
export class VerifyCredential {
  constructor(@Inject('IHashProvider') private readonly hashProvider: IHashProvider) {}

  async execute(password: string, user: any): Promise<{ isValid: boolean; credentialId?: string; needsRehash?: boolean }> {
    const passwordCredential = user.credentials.find((c: any) => c.type === 'password' && c.status === 'active');
    
    if (!passwordCredential || !passwordCredential.passwordData) {
      return { isValid: false };
    }

    const isValid = await this.hashProvider.verify(password, passwordCredential.passwordData.hash);
    
    if (isValid) {
      const needsRehash = this.hashProvider.needsRehash(passwordCredential.passwordData.hash);
      return { isValid: true, credentialId: passwordCredential.id, needsRehash };
    }

    return { isValid: false, credentialId: passwordCredential.id };
  }
}
