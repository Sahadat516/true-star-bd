import { AttributeAggregate } from '../../catalog/attribute/domain/AttributeAggregate';
import { AttributeDefinition } from '../../catalog/attribute/domain/AttributeDefinition';
import { AttributeMetadata } from '../../catalog/attribute/domain/AttributeMetadata';
import { AttributeConfiguration } from '../../catalog/attribute/domain/AttributeConfiguration';
import { AttributeLifecycle } from '../../catalog/attribute/domain/AttributeLifecycle';
import { AttributeVersion } from '../../catalog/attribute/domain/AttributeVersion';
import { AttributeId, AttributeCode, AttributeType } from '../../catalog/attribute/domain/ValueObjects';
import { AttributeValidationFailed } from '../../catalog/attribute/domain/AttributeErrors';

describe('AttributeAggregate', () => {
  it('should validate definition on creation (empty code)', () => {
    const def = new AttributeDefinition(new AttributeId('1'), new AttributeCode(''), 'Name', AttributeType.TEXT);
    expect(() => {
      new AttributeAggregate(def, new AttributeMetadata(), new AttributeConfiguration(), new AttributeLifecycle(), new AttributeVersion());
    }).toThrow(AttributeValidationFailed);
  });

  it('should prevent Rich Text from being a variant attribute', () => {
    const def = new AttributeDefinition(new AttributeId('1'), new AttributeCode('attr1'), 'Name', AttributeType.RICH_TEXT);
    const config = new AttributeConfiguration();
    config.isVariant = true;
    
    expect(() => {
      new AttributeAggregate(def, new AttributeMetadata(), config, new AttributeLifecycle(), new AttributeVersion());
    }).toThrow(AttributeValidationFailed);
  });
});\n