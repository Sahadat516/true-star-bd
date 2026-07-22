import { StoreAggregate } from '../../store/domain/StoreAggregate';
import { StoreProfile, StoreState } from '../../store/domain/ValueObjects';
import { StoreValidationService } from '../../store/domain/StoreValidationService';
import { StorePolicy } from '../../store/domain/StorePolicy';
import { StoreValidationFailed, InvalidStoreState } from '../../store/domain/StoreErrors';

describe('Store Foundation Domain Tests', () => {
  const validationService = new StoreValidationService(new StorePolicy());
  const profile = new StoreProfile('My Store', 'A cool store', 'Retail');

  it('creates a valid store in Draft state', () => {
    const store = StoreAggregate.create('store1', 'seller1', 'my-store', profile, validationService);
    expect(store.state).toBe(StoreState.Draft);
    expect(store.slug).toBe('my-store');
    expect(store.versions.length).toBe(1);
  });

  it('rejects invalid slugs', () => {
    expect(() => {
      StoreAggregate.create('store1', 'seller1', 'My Store!', profile, validationService);
    }).toThrow(StoreValidationFailed);
  });

  it('rejects invalid store names', () => {
    const badProfile = new StoreProfile('Ab', 'Too short', 'Retail');
    expect(() => {
      StoreAggregate.create('store1', 'seller1', 'valid-slug', badProfile, validationService);
    }).toThrow(StoreValidationFailed);
  });

  it('activates store via pending activation lifecycle bounds', () => {
    const store = StoreAggregate.create('store1', 'seller1', 'my-store', profile, validationService);
    store.state = StoreState.PendingActivation; // Mock manual transition to Pending
    
    store.activate();
    expect(store.state).toBe(StoreState.Active);
    expect(store.visibility.isPublic).toBe(true);
    expect(store.versions.length).toBe(2);
  });

  it('prevents direct activation from Draft without passing pending', () => {
    const store = StoreAggregate.create('store1', 'seller1', 'my-store', profile, validationService);
    expect(() => store.activate()).toThrow(InvalidStoreState);
  });

  it('archives active store', () => {
    const store = StoreAggregate.create('store1', 'seller1', 'my-store', profile, validationService);
    store.state = StoreState.Active; 
    store.archive();
    expect(store.state).toBe(StoreState.Archived);
    expect(store.deletedAt).not.toBeNull();
  });
});
