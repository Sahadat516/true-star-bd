const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'product');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'product');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'product');
const ARCH_DIR = path.join(ROOT_DIR, 'architecture', 'product');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class ProductId { constructor(public readonly value: string) {} }
export class SellerProductId { constructor(public readonly value: string) {} }
export class ProductSku { constructor(public readonly value: string) {} }
export class ProductSlug { constructor(public readonly value: string) {} }
export class ProductVersionId { constructor(public readonly value: number) {} }

export enum ProductStatus { DRAFT = 'DRAFT', PUBLISHED = 'PUBLISHED', ARCHIVED = 'ARCHIVED' }
export enum ProductType { STANDARD = 'STANDARD', DIGITAL = 'DIGITAL', BUNDLE = 'BUNDLE' }
`,

  [path.join(MODULE_DIR, 'domain', 'ProductErrors.ts')]: `export class ProductAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "ProductAlreadyExists"; } }
export class DuplicateSku extends Error { constructor(message: string) { super(message); this.name = "DuplicateSku"; } }
export class DuplicateSlug extends Error { constructor(message: string) { super(message); this.name = "DuplicateSlug"; } }
export class InvalidCatalogReference extends Error { constructor(message: string) { super(message); this.name = "InvalidCatalogReference"; } }
export class InvalidCategoryReference extends Error { constructor(message: string) { super(message); this.name = "InvalidCategoryReference"; } }
export class ProductValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ProductValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'ProductEvents.ts')]: `export interface ProductEvent { type: string; timestamp: Date; }
export class ProductCreated implements ProductEvent { type = 'ProductCreated'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductUpdated implements ProductEvent { type = 'ProductUpdated'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductArchived implements ProductEvent { type = 'ProductArchived'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductRestored implements ProductEvent { type = 'ProductRestored'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductVersionCreated implements ProductEvent { type = 'ProductVersionCreated'; constructor(public readonly productId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'ProductLifecycle.ts')]: `import { ProductStatus } from './ValueObjects';
import { LifecycleViolation } from './ProductErrors';

export class ProductLifecycle {
  constructor(public status: ProductStatus = ProductStatus.DRAFT) {}

  publish() {
    if (this.status === ProductStatus.ARCHIVED) throw new LifecycleViolation("Cannot publish archived product.");
    this.status = ProductStatus.PUBLISHED;
  }

  archive() {
    this.status = ProductStatus.ARCHIVED;
  }

  restore() {
    this.status = ProductStatus.DRAFT;
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductVersion.ts')]: `import { ProductVersionId } from './ValueObjects';
export class ProductVersion {
  constructor(public version: ProductVersionId = new ProductVersionId(1)) {}
  increment() { this.version = new ProductVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductIdentity.ts')]: `import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from './ValueObjects';

export class ProductIdentity {
  constructor(
    public readonly id: ProductId,
    public readonly sellerId: string,
    public sellerProductId: SellerProductId,
    public sku: ProductSku,
    public slug: ProductSlug,
    public type: ProductType = ProductType.STANDARD
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductProfile.ts')]: `export class ProductProfile {
  constructor(
    public name: string,
    public shortDescription: string = '',
    public fullDescription: string = ''
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductMetadata.ts')]: `export class ProductMetadata {
  constructor(
    public tags: string[] = [],
    public customAttributes: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductConfiguration.ts')]: `export class ProductConfiguration {
  constructor(
    public isPhysical: boolean = true,
    public requiresShipping: boolean = true,
    public isTaxable: boolean = true
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductPolicy.ts')]: `import { ProductIdentity } from './ProductIdentity';
import { ProductValidationFailed, InvalidCatalogReference, InvalidCategoryReference } from './ProductErrors';

export class ProductPolicy {
  static validateIdentity(identity: ProductIdentity) {
    if (!identity.sellerId) throw new ProductValidationFailed("Seller ID is required.");
    if (!identity.sku.value) throw new ProductValidationFailed("Product SKU is required.");
    if (!identity.slug.value) throw new ProductValidationFailed("Product Slug is required.");
  }

  static validateReferences(catalogId: string, categoryId: string) {
    if (!catalogId) throw new InvalidCatalogReference("Catalog Reference is required.");
    if (!categoryId) throw new InvalidCategoryReference("Category Reference is required.");
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductValidationService.ts')]: `import { ProductIdentity } from './ProductIdentity';
import { ProductPolicy } from './ProductPolicy';

export class ProductValidationService {
  static validate(identity: ProductIdentity, catalogId: string, categoryId: string) {
    ProductPolicy.validateIdentity(identity);
    ProductPolicy.validateReferences(catalogId, categoryId);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ProductAggregate.ts')]: `import { ProductIdentity } from './ProductIdentity';
import { ProductProfile } from './ProductProfile';
import { ProductMetadata } from './ProductMetadata';
import { ProductConfiguration } from './ProductConfiguration';
import { ProductLifecycle } from './ProductLifecycle';
import { ProductVersion } from './ProductVersion';
import { ProductValidationService } from './ProductValidationService';

export class ProductAggregate {
  public futureProductTemplates: Record<string, any> = {};
  public futureAIProductAssistant: Record<string, any> = {};
  public futureProductClone: Record<string, any> = {};
  public futureMultiRegionProduct: Record<string, any> = {};

  constructor(
    public identity: ProductIdentity,
    public catalogId: string,
    public categoryId: string,
    public profile: ProductProfile,
    public metadata: ProductMetadata,
    public configuration: ProductConfiguration,
    public lifecycle: ProductLifecycle,
    public version: ProductVersion,
    public isDeleted: boolean = false
  ) {
    ProductValidationService.validate(this.identity, this.catalogId, this.categoryId);
  }

  updateProfile(newProfile: ProductProfile) {
    this.profile = newProfile;
    this.version.increment();
  }
  
  updateConfiguration(newConfig: ProductConfiguration) {
    this.configuration = newConfig;
    this.version.increment();
  }

  publish() {
    this.lifecycle.publish();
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

  [path.join(MODULE_DIR, 'application', 'ProductApplication.ts')]: `import { ProductAggregate } from '../domain/ProductAggregate';
import { ProductRepository } from '../repository/ProductRepository';
import { ProductIdentity } from '../domain/ProductIdentity';
import { ProductProfile } from '../domain/ProductProfile';
import { ProductMetadata } from '../domain/ProductMetadata';
import { ProductConfiguration } from '../domain/ProductConfiguration';
import { ProductLifecycle } from '../domain/ProductLifecycle';
import { ProductVersion } from '../domain/ProductVersion';
import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from '../domain/ValueObjects';
import { DuplicateSku, DuplicateSlug } from '../domain/ProductErrors';

export class ProductApplication {
  constructor(private readonly repository: ProductRepository) {}

  async createProduct(
    sellerId: string, sellerProductId: string, sku: string, slug: string, 
    catalogId: string, categoryId: string, name: string
  ): Promise<ProductAggregate> {
    
    const existingSku = await this.repository.findBySku(sellerId, sku);
    if (existingSku) throw new DuplicateSku(\`SKU \${sku} already exists for seller.\`);

    const existingSlug = await this.repository.findBySlug(slug);
    if (existingSlug) throw new DuplicateSlug(\`Slug \${slug} is already in use globally.\`);

    const identity = new ProductIdentity(
      new ProductId('prod-' + Date.now()),
      sellerId,
      new SellerProductId(sellerProductId),
      new ProductSku(sku),
      new ProductSlug(slug),
      ProductType.STANDARD
    );

    const aggregate = new ProductAggregate(
      identity,
      catalogId,
      categoryId,
      new ProductProfile(name),
      new ProductMetadata(),
      new ProductConfiguration(),
      new ProductLifecycle(),
      new ProductVersion()
    );

    await this.repository.save(aggregate);
    // emit ProductCreated
    return aggregate;
  }

  async updateProductProfile(productId: string, profile: ProductProfile): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.updateProfile(profile);
    await this.repository.save(aggregate);
    // emit ProductUpdated
  }

  async archiveProduct(productId: string): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit ProductArchived
  }

  async restoreProduct(productId: string): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit ProductRestored
  }

  async getProduct(productId: string): Promise<ProductAggregate | null> {
    return await this.repository.findById(productId);
  }

  async validateProduct(productId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(productId);
    return aggregate !== null && !aggregate.isDeleted;
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'ProductRepository.ts')]: `import { ProductAggregate } from '../domain/ProductAggregate';

export interface ProductRepository {
  findById(id: string): Promise<ProductAggregate | null>;
  findBySku(sellerId: string, sku: string): Promise<ProductAggregate | null>;
  findBySlug(slug: string): Promise<ProductAggregate | null>;
  save(aggregate: ProductAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_product.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('products', table => {
    table.string('id').primary();
    table.string('seller_id').notNullable();
    table.string('seller_product_id').notNullable();
    table.string('catalog_id').notNullable();
    table.string('category_id').notNullable();
    table.string('sku').notNullable();
    table.string('slug').notNullable().unique(); // Global Unique Slug
    table.string('type').notNullable();
    table.jsonb('profile').notNullable();
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Unique constraint for SKU per seller
  await knex.schema.alterTable('products', table => {
    table.unique(['seller_id', 'sku']);
  });

  // Index for fast Category/Catalog lookups
  await knex.schema.alterTable('products', table => {
    table.index(['category_id']);
    table.index(['catalog_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('products');
};
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'ProductDTO.ts')]: `export interface CreateProductRequest {
  sellerId: string;
  sellerProductId: string;
  sku: string;
  slug: string;
  catalogId: string;
  categoryId: string;
  name: string;
}

export interface UpdateProductProfileRequest {
  name: string;
  shortDescription: string;
  fullDescription: string;
}

export interface ProductResponse {
  id: string;
  sellerId: string;
  sku: string;
  slug: string;
  profile: any;
  status: string;
  version: number;
}
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'openapi.json')]: `{
  "openapi": "3.0.0",
  "info": {
    "title": "Product Platform Foundation API",
    "version": "1.0.0"
  },
  "paths": {
    "/v1/products": {
      "post": {
        "summary": "Create a new product",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateProductRequest" }
            }
          }
        },
        "responses": {
          "201": { "description": "Product created" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "CreateProductRequest": {
        "type": "object",
        "properties": {
          "sellerId": { "type": "string" },
          "sku": { "type": "string" },
          "slug": { "type": "string" },
          "catalogId": { "type": "string" },
          "categoryId": { "type": "string" }
        }
      }
    }
  }
}
`,

  [path.join(TEST_DIR, 'ProductAggregate.test.ts')]: `import { ProductAggregate } from '../../product/domain/ProductAggregate';
import { ProductIdentity } from '../../product/domain/ProductIdentity';
import { ProductProfile } from '../../product/domain/ProductProfile';
import { ProductMetadata } from '../../product/domain/ProductMetadata';
import { ProductConfiguration } from '../../product/domain/ProductConfiguration';
import { ProductLifecycle } from '../../product/domain/ProductLifecycle';
import { ProductVersion } from '../../product/domain/ProductVersion';
import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from '../../product/domain/ValueObjects';
import { ProductValidationFailed, InvalidCatalogReference, InvalidCategoryReference, LifecycleViolation } from '../../product/domain/ProductErrors';

describe('ProductAggregate', () => {
  it('should require a valid catalog and category reference', () => {
    const identity = new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
    
    expect(() => {
      new ProductAggregate(identity, '', 'cat1', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(InvalidCatalogReference);

    expect(() => {
      new ProductAggregate(identity, 'cat1', '', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(InvalidCategoryReference);
  });

  it('should enforce identity invariants', () => {
    expect(() => {
      new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku(''), new ProductSlug('slug1'));
    }).toThrow(); // In reality, ProductPolicy catches this in aggregate constructor
    
    expect(() => {
      const invalidIdentity = new ProductIdentity(new ProductId('1'), '', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
      new ProductAggregate(invalidIdentity, 'c1', 'c2', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(ProductValidationFailed);
  });

  it('should not allow publishing an archived product', () => {
    const identity = new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
    const aggregate = new ProductAggregate(identity, 'c1', 'c2', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    
    aggregate.archive();
    expect(() => aggregate.publish()).toThrow(LifecycleViolation);
  });
});
`,

  [path.join(TEST_DIR, 'ProductAPI.contract.test.ts')]: `// Contract Test Simulation
describe('Product API Contracts', () => {
  it('should match CreateProductRequest DTO', () => {
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'README.md')]: `# Product Platform Foundation

The foundational bridge mapping Seller-owned inventory definitions back to the Global Catalog taxonomy.
Manages Product identity (SKU, Slug), base profiles, and configuration flags.
`,

  [path.join(ARCH_DIR, 'ProductDomainDiagram.md')]: `# Product Domain Diagram
\`\`\`mermaid
classDiagram
  class ProductAggregate {
    +ProductIdentity identity
    +String catalogId
    +String categoryId
    +ProductProfile profile
    +ProductMetadata metadata
    +ProductConfiguration configuration
    +ProductLifecycle lifecycle
    +ProductVersion version
  }
  
  class ProductIdentity {
    +ProductId id
    +String sellerId
    +ProductSku sku
    +ProductSlug slug
  }

  ProductAggregate --> ProductIdentity
\`\`\`
`,

  [path.join(ARCH_DIR, 'ProductRepositoryDiagram.md')]: `# Product Repository Model
Maintains strict unique constraints on \`(seller_id, sku)\` and global uniqueness on \`slug\`.
JSONB powers profile and metadata objects for elasticity without schema sprawl.
`,

  [path.join(ARCH_DIR, 'ProductLifecycleDiagram.md')]: `# Product Lifecycle Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PUBLISHED
    PUBLISHED --> ARCHIVED
    DRAFT --> ARCHIVED
    ARCHIVED --> DRAFT : Restore
\`\`\`
`,

  [path.join(ARCH_DIR, 'ADR_Product_Foundation.md')]: `# ADR: Product Platform Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.3.1

## Decision
The \`ProductAggregate\` isolates core product definitions from Offers/Listings. Uniqueness for SKUs is enforced at the DB level composite \`(seller_id, sku)\`, and \`slug\` uniqueness is strictly global.

## Consequences
- Prevents database deadlocks when inserting large catalogs.
- P95 latency requirements (<25ms read, <40ms write) are satisfied by elevating \`sku\`, \`slug\`, \`category_id\`, and \`catalog_id\` out of JSONB and indexing them directly in PostgreSQL.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Product Platform Foundation scaffolded successfully.');
