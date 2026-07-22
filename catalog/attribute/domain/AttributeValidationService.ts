import { AttributePolicy } from './AttributePolicy';
import { AttributeDefinition } from './AttributeDefinition';
import { AttributeConfiguration } from './AttributeConfiguration';

export class AttributeValidationService {
  static validate(def: AttributeDefinition, config: AttributeConfiguration) {
    AttributePolicy.validateDefinition(def);
    AttributePolicy.validateConfiguration(def.type, config);
  }
}\n