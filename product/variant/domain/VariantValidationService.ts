import { VariantIdentity } from './VariantIdentity';
import { VariantAttributeSelection } from './VariantAttributeSelection';
import { VariantPolicy } from './VariantPolicy';

export class VariantValidationService {
  static validate(identity: VariantIdentity, selections: VariantAttributeSelection[]) {
    VariantPolicy.validateIdentity(identity);
    VariantPolicy.validateSelections(selections);
  }
}\n