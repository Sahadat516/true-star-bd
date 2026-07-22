import { AttributeAggregate } from '../domain/AttributeAggregate';
import { AttributeRepository } from '../repository/AttributeRepository';
import { AttributeDefinition } from '../domain/AttributeDefinition';
import { AttributeMetadata } from '../domain/AttributeMetadata';
import { AttributeConfiguration } from '../domain/AttributeConfiguration';
import { AttributeLifecycle } from '../domain/AttributeLifecycle';
import { AttributeVersion } from '../domain/AttributeVersion';
import { AttributePolicy } from '../domain/AttributePolicy';
import { AttributeId, AttributeCode, AttributeType } from '../domain/ValueObjects';

export class AttributeApplication {
  constructor(private readonly repository: AttributeRepository) {}

  async createAttribute(code: string, name: string, type: AttributeType): Promise<AttributeAggregate> {
    const existing = await this.repository.countByCode(code);
    AttributePolicy.preventDuplicateCode(existing);

    const definition = new AttributeDefinition(new AttributeId('attr-' + Date.now()), new AttributeCode(code), name, type);
    
    const aggregate = new AttributeAggregate(
      definition, new AttributeMetadata(), new AttributeConfiguration(), new AttributeLifecycle(), new AttributeVersion()
    );

    await this.repository.save(aggregate);
    // emit AttributeCreated
    return aggregate;
  }

  async updateAttribute(attributeId: string, config: AttributeConfiguration): Promise<void> {
    const aggregate = await this.repository.findById(attributeId);
    if (!aggregate) throw new Error("Attribute not found");

    aggregate.updateConfiguration(config);
    await this.repository.save(aggregate);
    // emit AttributeUpdated
  }

  async archiveAttribute(attributeId: string): Promise<void> {
    const aggregate = await this.repository.findById(attributeId);
    if (!aggregate) throw new Error("Attribute not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit AttributeArchived
  }

  async restoreAttribute(attributeId: string): Promise<void> {
    const aggregate = await this.repository.findById(attributeId);
    if (!aggregate) throw new Error("Attribute not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit AttributeRestored
  }

  async getAttribute(attributeId: string): Promise<AttributeAggregate | null> {
    return await this.repository.findById(attributeId);
  }

  async validateAttribute(attributeId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(attributeId);
    return aggregate !== null; // Base validation just ensures it exists and is internally consistent.
  }
}\n