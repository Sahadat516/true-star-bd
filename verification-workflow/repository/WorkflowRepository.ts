import { VerificationWorkflowEngine } from '../domain/VerificationWorkflowEngine';

export interface WorkflowRepository {
  save(engine: VerificationWorkflowEngine): Promise<void>;
  findById(id: string): Promise<VerificationWorkflowEngine | null>;
  findByVerificationId(verificationId: string): Promise<VerificationWorkflowEngine | null>;
}
