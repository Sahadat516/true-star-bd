import { VariantAggregate } from '../../product/variant/domain/VariantAggregate';
import { VariantIdentity } from '../../product/variant/domain/VariantIdentity';
import { VariantProfile } from '../../product/variant/domain/VariantProfile';
import { VariantAttributeSelection } from '../../product/variant/domain/VariantAttributeSelection';
import { VariantConfiguration } from '../../product/variant/domain/VariantConfiguration';
import { VariantLifecycle } from '../../product/variant/domain/VariantLifecycle';
import { VariantVersion } from '../../product/variant/domain/VariantVersion';
import { VariantId, VariantSku, VariantCombinationHash, AttributeSelectionId, VariantType } from '../../product/variant/domain/ValueObjects';
import { InvalidAttributeSelection, VariantValidationFailed, LifecycleViolation } from '../../product/variant/domain/VariantErrors';

describe('VariantAggregate', () => {
  it('should require a valid product ID', () => {
    const identity = new VariantIdentity(new VariantId('1'), '', new VariantSku('sku1'), new VariantCombinationHash('hash'));
    
    expect(() => {
      new VariantAggregate(identity, [], new VariantProfile(), new VariantConfiguration(), new VariantLifecycle(), new VariantVersion());
    }).toThrow(VariantValidationFailed);
  });

  it('should detect duplicate attribute selection codes', () => {
    const identity = new VariantIdentity(new VariantId('1'), 'prod1', new VariantSku('sku1'), new VariantCombinationHash('hash'));
    const sel1 = new VariantAttributeSelection(new AttributeSelectionId('s1'), 'color', 'Red');
    const sel2 = new VariantAttributeSelection(new AttributeSelectionId('s2'), 'color', 'Blue');
    
    expect(() => {
      new VariantAggregate(identity, [sel1, sel2], new VariantProfile(), new VariantConfiguration(), new VariantLifecycle(), new VariantVersion());
    }).toThrow(InvalidAttributeSelection);
  });

  it('should not allow activating an archived variant', () => {
    const identity = new VariantIdentity(new VariantId('1'), 'prod1', new VariantSku('sku1'), new VariantCombinationHash('hash'));
    const aggregate = new VariantAggregate(identity, [], new VariantProfile(), new VariantConfiguration(), new VariantLifecycle(), new VariantVersion());
    
    aggregate.archive();
    expect(() => aggregate.activate()).toThrow(LifecycleViolation);
  });
});\n