import { BusinessVerificationRepository } from '../repository/BusinessVerificationRepository';
import { BusinessVerificationAggregate } from '../domain/BusinessVerificationAggregate';
import { BusinessProfile } from '../domain/BusinessEntities';
import { BusinessProfileAlreadyExists } from '../domain/BusinessErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateBusinessProfile {
  constructor(private repo: BusinessVerificationRepository) {}
  
  async execute(sellerId: string, profile: BusinessProfile, actor: string, traceId: string): Promise<void> {
    const exists = await this.repo.exists(sellerId);
    if (exists) throw new BusinessProfileAlreadyExists();
    
    const agg = BusinessVerificationAggregate.create(generateId(), sellerId, profile, actor, traceId);
    await this.repo.create(agg);
  }
}
