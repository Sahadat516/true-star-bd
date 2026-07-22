import { VerificationStatus, VerificationVersion } from './ValueObjects';

export class VerificationHistory {
  constructor(
    public readonly id: string,
    public readonly verificationId: string,
    public readonly version: VerificationVersion,
    public readonly previousStatus: VerificationStatus | null,
    public readonly newStatus: VerificationStatus,
    public readonly actor: string,
    public readonly correlationId: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date(),
    public readonly reason?: string
  ) {}
}
