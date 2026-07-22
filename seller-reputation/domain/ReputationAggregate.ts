import { ReputationProfile } from './ReputationProfile';
import { TrustScore } from './TrustScore';
import { ReputationLifecycle, ReputationStatus } from './ReputationLifecycle';
import { ReputationMetadata } from './ReputationMetadata';
import { ReputationVersion } from './ReputationVersion';
import { ScoreSnapshot } from './ScoreSnapshot';
import { InvalidScoreVersion } from './ReputationErrors';

export class ReputationAggregate {
  private snapshots: ScoreSnapshot[] = [];
  
  constructor(
    public readonly profile: ReputationProfile,
    public trustScore: TrustScore,
    public lifecycle: ReputationLifecycle,
    public metadata: ReputationMetadata,
    public version: ReputationVersion
  ) {}
  
  updateScore(newScore: TrustScore) {
    if (this.lifecycle.status !== ReputationStatus.ACTIVE) {
      throw new Error("Cannot update score of an inactive reputation profile");
    }
    this.trustScore = newScore;
    this.version.increment();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(`Score updated to ${newScore.score} at ${this.metadata.updatedAt.toISOString()}`);
  }
  
  archive() {
    this.lifecycle.archive();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(`Profile archived at ${this.metadata.updatedAt.toISOString()}`);
  }
  
  restore() {
    this.lifecycle.restore();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(`Profile restored at ${this.metadata.updatedAt.toISOString()}`);
  }
  
  createSnapshot(snapshot: ScoreSnapshot) {
    if (snapshot.version.value !== this.version.version.value) {
      throw new InvalidScoreVersion("Snapshot version must match aggregate version");
    }
    this.snapshots.push(snapshot);
  }
  
  getSnapshots() {
    return [...this.snapshots];
  }
}\n