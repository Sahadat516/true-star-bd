import { Injectable } from '@nestjs/common';

@Injectable()
export class VerificationService {
  async initiateEmailVerification(userId: string, email: string) {
    // Generate token, store in DB, publish event to send email
    return { status: 'PENDING', method: 'email', target: email };
  }
}
