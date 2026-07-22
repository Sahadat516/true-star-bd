import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly disposableDomains = new Set(['tempmail.com', '10minutemail.com', 'guerrillamail.com']);

  normalize(email: string): string {
    if (!email) throw new BadRequestException('Email is required');
    return email
      .trim()
      .toLowerCase()
      .normalize('NFKC');
  }

  checkDisposable(email: string): void {
    const domain = email.split('@')[1];
    if (this.disposableDomains.has(domain)) {
      throw new BadRequestException('Disposable email addresses are not allowed');
    }
  }
}
