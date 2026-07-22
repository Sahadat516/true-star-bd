import { Injectable } from '@nestjs/common';

@Injectable()
export class ProfileService {
  async initializeDefaultProfile(userId: string) {
    // Create initial profile record based on Identity claims
    return { userId, isInitialized: true, defaultAvatar: true };
  }
}
