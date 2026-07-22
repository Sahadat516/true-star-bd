import { VariantPolicy } from '../../product/variant/domain/VariantPolicy';
import { VariantAttributeSelection } from '../../product/variant/domain/VariantAttributeSelection';
import { AttributeSelectionId } from '../../product/variant/domain/ValueObjects';

describe('VariantCombination Logic', () => {
  it('should generate identical hashes regardless of input array order', () => {
    const sel1 = new VariantAttributeSelection(new AttributeSelectionId('s1'), 'size', 'L');
    const sel2 = new VariantAttributeSelection(new AttributeSelectionId('s2'), 'color', 'Red');
    
    const hash1 = VariantPolicy.generateCombinationHash([sel1, sel2]);
    const hash2 = VariantPolicy.generateCombinationHash([sel2, sel1]);
    
    expect(hash1).toEqual(hash2);
  });
});\n