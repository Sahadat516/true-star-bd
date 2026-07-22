import { AttributeDefinition } from './AttributeDefinition';
import { AttributeConfiguration } from './AttributeConfiguration';
import { AttributeValidationFailed, DuplicateAttributeCode } from './AttributeErrors';
import { AttributeType } from './ValueObjects';

export class AttributePolicy {
  static validateDefinition(def: AttributeDefinition) {
    if (!def.code.value || def.code.value.trim() === '') {
      throw new AttributeValidationFailed('Attribute code cannot be empty.');
    }
  }

  static validateConfiguration(type: AttributeType, config: AttributeConfiguration) {
    if (config.isVariant && type === AttributeType.RICH_TEXT) {
      throw new AttributeValidationFailed('Rich Text cannot be used as a Variant attribute.');
    }
  }

  static preventDuplicateCode(existingCount: number) {
    if (existingCount > 0) {
      throw new DuplicateAttributeCode('An attribute with this code already exists.');
    }
  }
}\n