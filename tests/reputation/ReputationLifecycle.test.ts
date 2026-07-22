import { ReputationLifecycle, ReputationStatus } from '../../seller-reputation/domain/ReputationLifecycle';

describe('ReputationLifecycle', () => {
  it('should archive and restore', () => {
    const lifecycle = new ReputationLifecycle();
    expect(lifecycle.status).toBe(ReputationStatus.ACTIVE);
    
    lifecycle.archive();
    expect(lifecycle.status).toBe(ReputationStatus.ARCHIVED);
    
    lifecycle.restore();
    expect(lifecycle.status).toBe(ReputationStatus.ACTIVE);
  });
});\n