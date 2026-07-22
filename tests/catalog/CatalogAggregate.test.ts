import { CatalogAggregate } from '../../catalog/domain/CatalogAggregate';
import { CatalogProfile } from '../../catalog/domain/CatalogProfile';
import { CatalogMetadata } from '../../catalog/domain/CatalogMetadata';
import { CatalogConfiguration } from '../../catalog/domain/CatalogConfiguration';
import { CatalogLifecycle } from '../../catalog/domain/CatalogLifecycle';
import { CatalogVersion } from '../../catalog/domain/CatalogVersion';
import { CatalogId, CatalogReference, CatalogType, CatalogStatus } from '../../catalog/domain/ValueObjects';
import { InvalidCatalogConfiguration, CatalogLifecycleViolation } from '../../catalog/domain/CatalogErrors';

describe('CatalogAggregate', () => {
  it('should validate configuration on creation', () => {
    const profile = new CatalogProfile(new CatalogId('1'), new CatalogReference('ref1'), CatalogType.GLOBAL, 'Name', 'Desc');
    const config = new CatalogConfiguration();
    (config as any).strictTaxonomy = undefined; // Force invalid
    
    expect(() => {
      new CatalogAggregate(profile, new CatalogMetadata(), config, new CatalogLifecycle(), new CatalogVersion());
    }).toThrow(InvalidCatalogConfiguration);
  });

  it('should prevent activating an archived catalog directly', () => {
    const profile = new CatalogProfile(new CatalogId('1'), new CatalogReference('ref1'), CatalogType.GLOBAL, 'Name', 'Desc');
    const aggregate = new CatalogAggregate(profile, new CatalogMetadata(), new CatalogConfiguration(), new CatalogLifecycle(), new CatalogVersion());
    
    aggregate.archive();
    expect(aggregate.lifecycle.status).toBe(CatalogStatus.ARCHIVED);
    
    expect(() => {
      aggregate.activate();
    }).toThrow(CatalogLifecycleViolation);
  });
  
  it('should increment version on updates', () => {
    const profile = new CatalogProfile(new CatalogId('1'), new CatalogReference('ref1'), CatalogType.GLOBAL, 'Name', 'Desc');
    const aggregate = new CatalogAggregate(profile, new CatalogMetadata(), new CatalogConfiguration(), new CatalogLifecycle(), new CatalogVersion());
    
    expect(aggregate.version.version.value).toBe(1);
    aggregate.updateConfiguration(new CatalogConfiguration(false));
    expect(aggregate.version.version.value).toBe(2);
  });
});\n