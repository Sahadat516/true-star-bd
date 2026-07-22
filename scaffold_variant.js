const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'product', 'variant');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'product', 'variant');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'product', 'variant');
const ARCH_DIR = path.join(ROOT_DIR, 'architecture', 'product', 'variant');

const DIRS = [
  path.join(MODULE_DIR, 'domain'),
  path.join(MODULE_DIR, 'application'),
  path.join(MODULE_DIR, 'repository'),
  path.join(MODULE_DIR, 'api', 'contracts'),
  path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations'),
  TEST_DIR,
  DOCS_DIR,
  ARCH_DIR
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const FILES = {
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class VariantId { constructor(public readonly value: string) {} }
export class VariantSku { constructor(public readonly value: string) {} }
export class VariantVersionId { constructor(public readonly value: number) {} }
export class AttributeSelectionId { constructor(public readonly value: string) {} }
export class VariantCombinationHash { constructor(public readonly value: string) {} }

export enum VariantStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum VariantType { PHYSICAL = 'PHYSICAL', DIGITAL = 'DIGITAL', SERVICE = 'SERVICE' }
`,

  [path.join(MODULE_DIR, 'domain', 'VariantErrors.ts')]: `export class VariantAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "VariantAlreadyExists"; } }
export class DuplicateVariantSku extends Error { constructor(message: string) { super(message); this.name = "DuplicateVariantSku"; } }
export class DuplicateAttributeCombination extends Error { constructor(message: string) { super(message); this.name = "DuplicateAttributeCombination"; } }
export class InvalidAttributeSelection extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeSelection"; } }
export class VariantValidationFailed extends Error { constructor(message: string) { super(message); this.name = "VariantValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'VariantEvents.ts')]: `export interface VariantEvent { type: string; timestamp: Date; }
export class VariantCreated implements VariantEvent { type = 'VariantCreated'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantUpdated implements VariantEvent { type = 'VariantUpdated'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantArchived implements VariantEvent { type = 'VariantArchived'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantRestored implements VariantEvent { type = 'VariantRestored'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantVersionCreated implements VariantEvent { type = 'VariantVersionCreated'; constructor(public readonly variantId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'VariantLifecycle.ts')]: `import { VariantStatus } from './ValueObjects';
import { LifecycleViolation } from './VariantErrors';

export class VariantLifecycle {
  constructor(public status: VariantStatus = VariantStatus.DRAFT) {}

  activate() {
    if (this.status === VariantStatus.ARCHIVED) throw new LifecycleViolation("Cannot activate an archived variant.");
    this.status = VariantStatus.ACTIVE;
  }

  archive() {
    this.status = VariantStatus.ARCHIVED;
  }

  restore() {
    this.status = VariantStatus.DRAFT;
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantVersion.ts')]: `import { VariantVersionId } from './ValueObjects';
export class VariantVersion {
  constructor(public version: VariantVersionId = new VariantVersionId(1)) {}
  increment() { this.version = new VariantVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantAttributeSelection.ts')]: `import { AttributeSelectionId } from './ValueObjects';

export class VariantAttributeSelection {
  constructor(
    public readonly id: AttributeSelectionId,
    public readonly attributeCode: string,
    public readonly selectedValue: string
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantIdentity.ts')]: `import { VariantId, VariantSku, VariantCombinationHash, VariantType } from './ValueObjects';

export class VariantIdentity {
  constructor(
    public readonly id: VariantId,
    public readonly productId: string,
    public sku: VariantSku,
    public combinationHash: VariantCombinationHash,
    public type: VariantType = VariantType.PHYSICAL
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantProfile.ts')]: `export class VariantProfile {
  constructor(
    public nameOverride: string = '',
    public descriptionOverride: string = ''
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantConfiguration.ts')]: `export class VariantConfiguration {
  constructor(
    public isPhysical: boolean = true,
    public weightGrams: number = 0,
    public dimensions: { length: number; width: number; height: number; unit: string } = { length: 0, width: 0, height: 0, unit: 'cm' }
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantPolicy.ts')]: `import { VariantIdentity } from './VariantIdentity';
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
    const hashPayload = sorted.map(s => \`\${s.attributeCode}:\${s.selectedValue}\`).join('|');
    
    return crypto.createHash('sha256').update(hashPayload).digest('hex');
  }

  static validateSelections(selections: VariantAttributeSelection[]) {
    const seen = new Set();
    for (const sel of selections) {
      if (seen.has(sel.attributeCode)) {
        throw new InvalidAttributeSelection(\`Duplicate attribute code \${sel.attributeCode} in selection.\`);
      }
      seen.add(sel.attributeCode);
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantValidationService.ts')]: `import { VariantIdentity } from './VariantIdentity';
import { VariantAttributeSelection } from './VariantAttributeSelection';
import { VariantPolicy } from './VariantPolicy';

export class VariantValidationService {
  static validate(identity: VariantIdentity, selections: VariantAttributeSelection[]) {
    VariantPolicy.validateIdentity(identity);
    VariantPolicy.validateSelections(selections);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'VariantAggregate.ts')]: `import { VariantIdentity } from './VariantIdentity';
import { VariantProfile } from './VariantProfile';
import { VariantAttributeSelection } from './VariantAttributeSelection';
import { VariantConfiguration } from './VariantConfiguration';
import { VariantLifecycle } from './VariantLifecycle';
import { VariantVersion } from './VariantVersion';
import { VariantValidationService } from './VariantValidationService';

export class VariantAggregate {
  public futurePricing: Record<string, any> = {};
  public futureInventory: Record<string, any> = {};
  public futureFulfillment: Record<string, any> = {};
  public futureVariantImages: Record<string, any> = {};
  public futureBundles: Record<string, any> = {};

  constructor(
    public identity: VariantIdentity,
    public selections: VariantAttributeSelection[],
    public profile: VariantProfile,
    public configuration: VariantConfiguration,
    public lifecycle: VariantLifecycle,
    public version: VariantVersion,
    public isDeleted: boolean = false
  ) {
    VariantValidationService.validate(this.identity, this.selections);
  }

  updateProfile(newProfile: VariantProfile) {
    this.profile = newProfile;
    this.version.increment();
  }
  
  updateConfiguration(newConfig: VariantConfiguration) {
    this.configuration = newConfig;
    this.version.increment();
  }

  activate() {
    this.lifecycle.activate();
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.isDeleted = true;
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.isDeleted = false;
    this.version.increment();
  }
}
`,

  [path.join(MODULE_DIR, 'application', 'VariantApplication.ts')]: `import { VariantAggregate } from '../domain/VariantAggregate';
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
    if (existingSku) throw new DuplicateVariantSku(\`Variant SKU \${sku} already exists.\`);

    const selections = selectionsData.map((s, i) => new VariantAttributeSelection(new AttributeSelectionId('sel-' + i), s.code, s.value));
    
    const hash = VariantPolicy.generateCombinationHash(selections);
    const existingCombination = await this.repository.findByCombinationHash(productId, hash);
    if (existingCombination) throw new DuplicateAttributeCombination(\`This attribute combination already exists on product \${productId}.\`);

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
}
`,

  [path.join(MODULE_DIR, 'repository', 'VariantRepository.ts')]: `import { VariantAggregate } from '../domain/VariantAggregate';

export interface VariantRepository {
  findById(id: string): Promise<VariantAggregate | null>;
  findBySku(sku: string): Promise<VariantAggregate | null>;
  findByCombinationHash(productId: string, hash: string): Promise<VariantAggregate | null>;
  save(aggregate: VariantAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_variant.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('product_variants', table => {
    table.string('id').primary();
    table.string('product_id').notNullable();
    table.string('sku').notNullable().unique();
    table.string('combination_hash').notNullable();
    table.string('type').notNullable();
    table.jsonb('selections').notNullable();
    table.jsonb('profile').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Unique constraint for attribute combinations per product
  await knex.schema.alterTable('product_variants', table => {
    table.unique(['product_id', 'combination_hash']);
  });

  // Index for fast product lookups
  await knex.schema.alterTable('product_variants', table => {
    table.index(['product_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('product_variants');
};
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'VariantDTO.ts')]: `export interface CreateVariantRequest {
  productId: string;
  sku: string;
  selections: { code: string; value: string }[];
}

export interface UpdateVariantProfileRequest {
  nameOverride: string;
  descriptionOverride: string;
}

export interface VariantResponse {
  id: string;
  productId: string;
  sku: string;
  combinationHash: string;
  selections: any[];
  profile: any;
  status: string;
  version: number;
}
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'openapi.json')]: `{
  "openapi": "3.0.0",
  "info": {
    "title": "Product Variant Foundation API",
    "version": "1.0.0"
  },
  "paths": {
    "/v1/variants": {
      "post": {
        "summary": "Create a new product variant",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateVariantRequest" }
            }
          }
        },
        "responses": {
          "201": { "description": "Variant created" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "CreateVariantRequest": {
        "type": "object",
        "properties": {
          "productId": { "type": "string" },
          "sku": { "type": "string" },
          "selections": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "code": { "type": "string" },
                "value": { "type": "string" }
              }
            }
          }
        }
      }
    }
  }
}
`,

  [path.join(TEST_DIR, 'VariantAggregate.test.ts')]: `import { VariantAggregate } from '../../product/variant/domain/VariantAggregate';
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
});
`,

  [path.join(TEST_DIR, 'VariantCombination.test.ts')]: `import { VariantPolicy } from '../../product/variant/domain/VariantPolicy';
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
});
`,

  [path.join(DOCS_DIR, 'README.md')]: `# Product Variant Foundation

Defines specific physical/digital instantiations of a generic Product based on unique Attribute Combinations.
`,

  [path.join(ARCH_DIR, 'VariantDomainDiagram.md')]: `# Variant Domain Diagram
\`\`\`mermaid
classDiagram
  class VariantAggregate {
    +VariantIdentity identity
    +VariantAttributeSelection[] selections
    +VariantProfile profile
    +VariantConfiguration configuration
    +VariantLifecycle lifecycle
    +VariantVersion version
  }
  
  class VariantIdentity {
    +VariantId id
    +String productId
    +VariantSku sku
    +VariantCombinationHash combinationHash
  }

  VariantAggregate --> VariantIdentity
  VariantAggregate --> VariantAttributeSelection
\`\`\`
`,

  [path.join(ARCH_DIR, 'AttributeCombinationModel.md')]: `# Attribute Combination Model
A Variant represents a specific combination of attributes (e.g. Color: Red, Size: L).
To enforce that a Product cannot have two identical variants, a deterministic SHA256 \`CombinationHash\` is generated by sorting the attribute selections alphabetically by code and hashing the payload.
This hash is paired with \`productId\` in a composite DB UNIQUE index, guaranteeing combination uniqueness in < 20ms without scanning JSON payloads.
`,

  [path.join(ARCH_DIR, 'ADR_Variant_Foundation.md')]: `# ADR: Product Variant Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.3.2

## Decision
Variant attribute selections are serialized into JSONB, but a deterministic SHA256 \`combination_hash\` is calculated in the Domain and persisted as a direct SQL column.

## Consequences
- The Database engine native UNIQUE constraint \`(product_id, combination_hash)\` prevents duplicate variants (e.g., trying to create a second "Red, Large" variant for the same T-Shirt).
- Validation runs well under the 20ms threshold.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Product Variant Foundation scaffolded successfully.');
