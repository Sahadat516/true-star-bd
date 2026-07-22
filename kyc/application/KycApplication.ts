import { KycRepository } from '../repository/KycRepository';
import { IndividualKycAggregate } from '../domain/IndividualKycAggregate';
import { KycProfileData } from '../domain/ValueObjects';
import { KycProfileAlreadyExists } from '../domain/KycErrors';

// Shared Encryption Mock SDK representation
export interface EncryptionSDK {
  encrypt(plainText: string): { ciphertext: string; iv: string };
  decrypt(ciphertext: string, iv: string): string;
}

const generateId = () => Math.random().toString(36).substring(7);

export class CreateKycProfile {
  constructor(private repo: KycRepository) {}
  
  // Follows the pipeline: Authorization -> Validation -> Policy -> Audit -> Event
  async execute(sellerId: string, verificationId: string, data: KycProfileData, actor: string, traceId: string): Promise<void> {
    const exists = await this.repo.exists(sellerId);
    if (exists) throw new KycProfileAlreadyExists();
    
    // Domain handles validation, policy, and audit/events inherently inside the Aggregate
    const agg = IndividualKycAggregate.create(generateId(), sellerId, verificationId, data, actor, traceId);
    
    await this.repo.create(agg);
  }
}
