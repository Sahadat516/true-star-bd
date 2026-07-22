import { ComplianceState } from './ValueObjects';

export class ComplianceHistory {
  constructor(
    public readonly id: string,
    public readonly complianceId: string,
    public readonly version: number,
    public readonly previousState: ComplianceState | null,
    public readonly newState: ComplianceState,
    public readonly actor: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
