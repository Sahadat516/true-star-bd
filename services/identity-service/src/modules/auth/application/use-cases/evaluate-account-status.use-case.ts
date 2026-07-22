import { Injectable } from '@nestjs/common';

@Injectable()
export class EvaluateAccountStatus {
  execute(user: any): { isAllowed: boolean; reason?: string } {
    if (user.accountStatus === 'ACTIVE') {
      return { isAllowed: true };
    }
    return { isAllowed: false, reason: user.accountStatus };
  }
}
