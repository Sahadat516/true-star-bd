import { VariantIdentity } from './VariantIdentity';
import { VariantAttributeSelection } from './VariantAttributeSelection';
import { VariantValidationFailed, InvalidAttributeSelection } from './VariantErrors';
import * as crypto from 'crypto';

export class VariantPolicy {
  static validateIdentity(identity: VariantIdentity) {
    if (!identity.productId) throw new VariantValidationFailed("Product ID is required.");
    if (!identity.sku.value) throw new VariantValidationFailed("Variant SKU is required.");
  }

  static generateCombinationHash(selections: VariantAttributeSelection[]): string {
    if (selections.length === 0) return 'default';
    
    // Sort by attribute code to ensure consistent hashing regardless of array order
    const sorted = [...selections].sort((a, b) => a.attributeCode.localeCompare(b.attributeCode));
    const hashPayload = sorted.map(s => `${s.attributeCode}:${s.selectedValue}`).join('|');
    
    return crypto.createHash('sha256').update(hashPayload).digest('hex');
  }

  static validateSelections(selections: VariantAttributeSelection[]) {
    const seen = new Set();
    for (const sel of selections) {
      if (seen.has(sel.attributeCode)) {
        throw new InvalidAttributeSelection(`Duplicate attribute code ${sel.attributeCode} in selection.`);
      }
      seen.add(sel.attributeCode);
    }
  }
}\n