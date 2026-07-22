export interface CreateCategoryPlatformRequest {
  categoryId: string;
  ownerId: string;
}

export interface UpdateGovernanceRequest {
  isRestricted: boolean;
  requiresApproval: boolean;
  approvers: string[];
}

export interface CategoryPlatformResponse {
  id: string;
  categoryId: string;
  governance: any;
  administration: any;
  publicationState: string;
  approvalState: string;
  version: number;
}\n