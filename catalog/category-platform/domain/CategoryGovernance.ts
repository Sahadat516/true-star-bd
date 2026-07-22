import { GovernanceId } from './ValueObjects';

export class CategoryGovernance {
  public futurePermissionMatrix: Record<string, any> = {};

  constructor(
    public readonly id: GovernanceId,
    public isRestricted: boolean = false,
    public requiresApproval: boolean = true,
    public approvers: string[] = []
  ) {}
}\n