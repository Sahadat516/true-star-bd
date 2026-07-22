import { VariantAggregate } from '../domain/VariantAggregate';
import { VariantRepository } from '../repository/VariantRepository';
import { VariantIdentity } from '../domain/VariantIdentity';
import { VariantProfile } from '../domain/VariantProfile';
import { VariantAttributeSelection } from '../domain/VariantAttributeSelection';
import { VariantConfiguration } from '../domain/VariantConfiguration';
import { VariantLifecycle } from '../domain/VariantLifecycle';
import { VariantVersion } from '../domain/VariantVersion';
import { VariantId, VariantSku, VariantCombinationHash, VariantType, AttributeSelectionId } from '../domain/ValueObjects';
import { DuplicateVariantSku, DuplicateAttributeCombination } from '../domain/VariantErrors';
import { VariantPolicy } from '../domain/VariantPolicy';

export class VariantApplication {
  constructor(private readonly repository: VariantRepository) {}

  async createVariant(
    productId: string, sku: string, selectionsData: {code: string, value: string}[]
  ): Promise<VariantAggregate> {
    
    const existingSku = await this.repository.findBySku(sku);
    if (existingSku) throw new DuplicateVariantSku(`Variant SKU ${sku} already exists.`);

    const selections = selectionsData.map((s, i) => new VariantAttributeSelection(new AttributeSelectionId('sel-' + i), s.code, s.value));
    
    const hash = VariantPolicy.generateCombinationHash(selections);
    const existingCombination = await this.repository.findByCombinationHash(productId, hash);
    if (existingCombination) throw new DuplicateAttributeCombination(`This attribute combination already exists on product ${productId}.`);

    const identity = new VariantIdentity(
      new VariantId('var-' + Date.now()),
      productId,
      new VariantSku(sku),
      new VariantCombinationHash(hash),
      VariantType.PHYSICAL
    );

    const aggregate = new VariantAggregate(
      identity,
      selections,
      new VariantProfile(),
      new VariantConfiguration(),
      new VariantLifecycle(),
      new VariantVersion()
    );

    await this.repository.save(aggregate);
    // emit VariantCreated
    return aggregate;
  }

  async archiveVariant(variantId: string): Promise<void> {
    const aggregate = await this.repository.findById(variantId);
    if (!aggregate) throw new Error("Variant not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit VariantArchived
  }

  async getVariant(variantId: string): Promise<VariantAggregate | null> {
    return await this.repository.findById(variantId);
  }
}\n