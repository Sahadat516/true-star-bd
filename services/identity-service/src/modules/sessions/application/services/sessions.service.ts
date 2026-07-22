import { Injectable } from '@nestjs/common';

@Injectable()
export class SessionsService {
  async createSession(data: { userId: string, deviceId: string, ipAddress: string, userAgent: string, riskLevel: string }) {
    // Generate Access & Refresh Tokens using ITokenProvider
    return {
      accessToken: 'jwt_access_mock',
      refreshToken: 'jwt_refresh_mock',
      expiresIn: 900
    };
  }
}
