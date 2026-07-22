import { ReputationValidationFailed } from './ReputationErrors';

export class ReputationPolicy {
  static validateOneProfilePerSeller(existingProfiles: number) {
    if (existingProfiles > 0) {
      throw new ReputationValidationFailed('Only one reputation profile allowed per seller');
    }
  }
  
  static validateSnapshotIntegrity(snapshotData: any) {
    if (!snapshotData || typeof snapshotData !== 'object') {
      throw new ReputationValidationFailed('Snapshot data is corrupted or invalid');
    }
  }
}\n