import { Injectable } from '@nestjs/common';

@Injectable()
export class DevicesService {
  async registerDevice(data: { userId: string, fingerprint: string, ipAddress: string }) {
    // In real app, check if device exists. If trusted, skip MFA.
    return { id: 'dev_' + Date.now().toString(), isTrusted: false };
  }
}
