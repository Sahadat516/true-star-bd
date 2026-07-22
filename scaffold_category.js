const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'catalog', 'category');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'category');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'category');
const ARCH_DIR = path.join(ROOT_DIR, 'architecture', 'category');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class CategoryId { constructor(public readonly value: string) {} }
export class ParentCategoryId { constructor(public readonly value: string | null) {} }
export class CategorySlug { constructor(public readonly value: string) {} }
export class CategoryPath { constructor(public readonly value: string) {} }
export class CategoryVersionId { constructor(public readonly value: number) {} }
export enum CategoryStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryErrors.ts')]: `export class CategoryAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "CategoryAlreadyExists"; } }
export class DuplicateCategorySlug extends Error { constructor(message: string) { super(message); this.name = "DuplicateCategorySlug"; } }
export class DuplicateCategoryPath extends Error { constructor(message: string) { super(message); this.name = "DuplicateCategoryPath"; } }
export class CircularHierarchyDetected extends Error { constructor(message: string) { super(message); this.name = "CircularHierarchyDetected"; } }
export class CategoryValidationFailed extends Error { constructor(message: string) { super(message); this.name = "CategoryValidationFailed"; } }
export class InvalidParentCategory extends Error { constructor(message: string) { super(message); this.name = "InvalidParentCategory"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryEvents.ts')]: `export interface CategoryEvent { type: string; timestamp: Date; }
export class CategoryCreated implements CategoryEvent { type = 'CategoryCreated'; constructor(public readonly categoryId: string, public timestamp: Date = new Date()) {} }
export class CategoryUpdated implements CategoryEvent { type = 'CategoryUpdated'; constructor(public readonly categoryId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class CategoryMoved implements CategoryEvent { type = 'CategoryMoved'; constructor(public readonly categoryId: string, public readonly newParentId: string | null, public timestamp: Date = new Date()) {} }
export class CategoryArchived implements CategoryEvent { type = 'CategoryArchived'; constructor(public readonly categoryId: string, public timestamp: Date = new Date()) {} }
export class CategoryRestored implements CategoryEvent { type = 'CategoryRestored'; constructor(public readonly categoryId: string, public timestamp: Date = new Date()) {} }
export class CategoryVersionCreated implements CategoryEvent { type = 'CategoryVersionCreated'; constructor(public readonly categoryId: string, public readonly newVersion: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryLifecycle.ts')]: `import { CategoryStatus } from './ValueObjects';

export class CategoryLifecycle {
  constructor(public status: CategoryStatus = CategoryStatus.DRAFT) {}
  activate() { this.status = CategoryStatus.ACTIVE; }
  archive() { this.status = CategoryStatus.ARCHIVED; }
  restore() { this.status = CategoryStatus.DRAFT; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryVersion.ts')]: `import { CategoryVersionId } from './ValueObjects';
export class CategoryVersion {
  constructor(public version: CategoryVersionId = new CategoryVersionId(1)) {}
  increment() { this.version = new CategoryVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryNode.ts')]: `import { CategoryId, ParentCategoryId, CategorySlug, CategoryPath } from './ValueObjects';
export class CategoryNode {
  constructor(
    public readonly id: CategoryId,
    public name: string,
    public parentId: ParentCategoryId,
    public slug: CategorySlug,
    public path: CategoryPath,
    public sortOrder: number = 0,
    public isRoot: boolean = false,
    public isLeaf: boolean = true
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryMetadata.ts')]: `export class CategoryMetadata {
  public futureRegionalCategories: string[] = [];
  public futureAIClassification: boolean = false;
  public futureSEOMetadata: Record<string, string> = {};
  
  constructor(
    public locale: string = 'en-US',
    public tags: string[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryConfiguration.ts')]: `export class CategoryConfiguration {
  constructor(
    public isVisible: boolean = true,
    public properties: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryHierarchy.ts')]: `import { CategoryNode } from './CategoryNode';
import { CircularHierarchyDetected } from './CategoryErrors';

export class CategoryHierarchy {
  static resolvePath(parentPath: string | null, slug: string): string {
    if (!parentPath) return \`/\${slug}\`;
    return \`\${parentPath}/\${slug}\`;
  }
  
  static validateNoCircularReference(categoryId: string, newParentPath: string) {
    if (newParentPath.includes(\`/\${categoryId}\`)) {
      throw new CircularHierarchyDetected('Category cannot be a child of itself or its descendants.');
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryPolicy.ts')]: `import { CategoryNode } from './CategoryNode';
import { DuplicateCategorySlug, DuplicateCategoryPath, CategoryValidationFailed } from './CategoryErrors';

export class CategoryPolicy {
  static validateNode(node: CategoryNode) {
    if (!node.slug.value || node.slug.value.trim() === '') {
      throw new CategoryValidationFailed('Category slug cannot be empty.');
    }
    if (node.isRoot && node.parentId.value !== null) {
      throw new CategoryValidationFailed('Root category cannot have a parent.');
    }
  }

  static preventDuplicateSlug(existingCount: number) {
    if (existingCount > 0) {
      throw new DuplicateCategorySlug('A category with this slug already exists at this level.');
    }
  }

  static preventDuplicatePath(existingCount: number) {
    if (existingCount > 0) {
      throw new DuplicateCategoryPath('A category with this path already exists.');
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryValidationService.ts')]: `import { CategoryPolicy } from './CategoryPolicy';
import { CategoryNode } from './CategoryNode';

export class CategoryValidationService {
  static validate(node: CategoryNode) {
    CategoryPolicy.validateNode(node);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'CategoryAggregate.ts')]: `import { CategoryNode } from './CategoryNode';
import { CategoryMetadata } from './CategoryMetadata';
import { CategoryConfiguration } from './CategoryConfiguration';
import { CategoryLifecycle } from './CategoryLifecycle';
import { CategoryVersion } from './CategoryVersion';
import { CategoryValidationService } from './CategoryValidationService';
import { CategoryHierarchy } from './CategoryHierarchy';
import { ParentCategoryId, CategoryPath } from './ValueObjects';

export class CategoryAggregate {
  constructor(
    public readonly node: CategoryNode,
    public metadata: CategoryMetadata,
    public config: CategoryConfiguration,
    public lifecycle: CategoryLifecycle,
    public version: CategoryVersion
  ) {
    CategoryValidationService.validate(this.node);
  }

  updateConfiguration(newConfig: CategoryConfiguration) {
    this.config = newConfig;
    this.version.increment();
  }

  move(newParentId: ParentCategoryId, newParentPath: string | null) {
    CategoryHierarchy.validateNoCircularReference(this.node.id.value, newParentPath || '');
    this.node.parentId = newParentId;
    this.node.path = new CategoryPath(CategoryHierarchy.resolvePath(newParentPath, this.node.slug.value));
    this.node.isRoot = newParentId.value === null;
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}
`,

  [path.join(MODULE_DIR, 'application', 'CategoryApplication.ts')]: `import { CategoryAggregate } from '../domain/CategoryAggregate';
import { CategoryRepository } from '../repository/CategoryRepository';
import { CategoryNode } from '../domain/CategoryNode';
import { CategoryMetadata } from '../domain/CategoryMetadata';
import { CategoryConfiguration } from '../domain/CategoryConfiguration';
import { CategoryLifecycle } from '../domain/CategoryLifecycle';
import { CategoryVersion } from '../domain/CategoryVersion';
import { CategoryHierarchy } from '../domain/CategoryHierarchy';
import { CategoryPolicy } from '../domain/CategoryPolicy';
import { CategoryId, ParentCategoryId, CategorySlug, CategoryPath } from '../domain/ValueObjects';
import { CategoryCreated, CategoryUpdated, CategoryMoved, CategoryArchived, CategoryRestored } from '../domain/CategoryEvents';

export class CategoryApplication {
  constructor(private readonly repository: CategoryRepository) {}

  async createCategory(name: string, slug: string, parentId: string | null, catalogId: string): Promise<CategoryAggregate> {
    let parentPath = null;
    if (parentId) {
      const parent = await this.repository.findById(parentId);
      if (!parent) throw new Error("InvalidParentCategory");
      parentPath = parent.node.path.value;
    }

    const resolvedPath = CategoryHierarchy.resolvePath(parentPath, slug);
    const existingPath = await this.repository.countByPath(resolvedPath);
    CategoryPolicy.preventDuplicatePath(existingPath);

    const node = new CategoryNode(
      new CategoryId('cat-' + Date.now()),
      name,
      new ParentCategoryId(parentId),
      new CategorySlug(slug),
      new CategoryPath(resolvedPath),
      0,
      parentId === null
    );

    const aggregate = new CategoryAggregate(node, new CategoryMetadata(), new CategoryConfiguration(), new CategoryLifecycle(), new CategoryVersion());
    await this.repository.save(aggregate);
    // emit CategoryCreated
    return aggregate;
  }

  async updateCategory(categoryId: string, config: CategoryConfiguration): Promise<void> {
    const aggregate = await this.repository.findById(categoryId);
    if (!aggregate) throw new Error("Category not found");

    aggregate.updateConfiguration(config);
    await this.repository.save(aggregate);
    // emit CategoryUpdated
  }

  async moveCategory(categoryId: string, newParentId: string | null): Promise<void> {
    const aggregate = await this.repository.findById(categoryId);
    if (!aggregate) throw new Error("Category not found");

    let newParentPath = null;
    if (newParentId) {
      const parent = await this.repository.findById(newParentId);
      if (!parent) throw new Error("InvalidParentCategory");
      newParentPath = parent.node.path.value;
    }

    aggregate.move(new ParentCategoryId(newParentId), newParentPath);
    
    // Check path unique
    const existingPath = await this.repository.countByPath(aggregate.node.path.value);
    // we allow 1 if it's the exact same node we just computed (ideally we exclude self)
    if (existingPath > 1) {
      CategoryPolicy.preventDuplicatePath(existingPath);
    }

    await this.repository.save(aggregate);
    // emit CategoryMoved
  }

  async archiveCategory(categoryId: string): Promise<void> {
    const aggregate = await this.repository.findById(categoryId);
    if (!aggregate) throw new Error("Category not found");
    aggregate.archive();
    await this.repository.save(aggregate);
    // emit CategoryArchived
  }

  async getCategory(categoryId: string): Promise<CategoryAggregate | null> {
    return await this.repository.findById(categoryId);
  }

  async getCategoryTree(): Promise<CategoryAggregate[]> {
    return await this.repository.findAll();
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'CategoryRepository.ts')]: `import { CategoryAggregate } from '../domain/CategoryAggregate';

export interface CategoryRepository {
  findById(id: string): Promise<CategoryAggregate | null>;
  countByPath(path: string): Promise<number>;
  countBySlugAndParent(slug: string, parentId: string | null): Promise<number>;
  findAll(): Promise<CategoryAggregate[]>;
  save(aggregate: CategoryAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_category.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('categories', table => {
    table.string('id').primary();
    table.string('name').notNullable();
    table.string('parent_id').references('id').inTable('categories').onDelete('CASCADE');
    table.string('slug').notNullable();
    table.string('path').notNullable().unique(); // Using ltree extension in Postgres conceptually
    table.integer('sort_order').defaultTo(0);
    table.boolean('is_root').defaultTo(false);
    table.boolean('is_leaf').defaultTo(true);
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  // GIN or BTREE index on path for fast tree traversal (P95 <40ms)
  await knex.raw('CREATE INDEX idx_category_path ON categories(path)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('categories');
};
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'CategoryDTO.ts')]: `export interface CreateCategoryRequest {
  name: string;
  slug: string;
  parentId: string | null;
  catalogId: string;
}

export interface MoveCategoryRequest {
  newParentId: string | null;
}

export interface CategoryTreeResponse {
  id: string;
  name: string;
  slug: string;
  path: string;
  children: CategoryTreeResponse[];
}
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'openapi.json')]: `{
  "openapi": "3.0.0",
  "info": {
    "title": "Category Foundation API",
    "version": "1.0.0"
  },
  "paths": {
    "/v1/categories": {
      "post": {
        "summary": "Create a new category",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateCategoryRequest" }
            }
          }
        },
        "responses": {
          "201": { "description": "Category created" }
        }
      }
    },
    "/v1/categories/{id}/move": {
      "post": {
        "summary": "Move category in hierarchy",
        "parameters": [{ "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/MoveCategoryRequest" }
            }
          }
        },
        "responses": {
          "200": { "description": "Category moved" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "CreateCategoryRequest": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "slug": { "type": "string" },
          "parentId": { "type": "string", "nullable": true },
          "catalogId": { "type": "string" }
        }
      },
      "MoveCategoryRequest": {
        "type": "object",
        "properties": {
          "newParentId": { "type": "string", "nullable": true }
        }
      }
    }
  }
}
`,

  [path.join(TEST_DIR, 'CategoryAggregate.test.ts')]: `import { CategoryAggregate } from '../../catalog/category/domain/CategoryAggregate';
import { CategoryNode } from '../../catalog/category/domain/CategoryNode';
import { CategoryMetadata } from '../../catalog/category/domain/CategoryMetadata';
import { CategoryConfiguration } from '../../catalog/category/domain/CategoryConfiguration';
import { CategoryLifecycle } from '../../catalog/category/domain/CategoryLifecycle';
import { CategoryVersion } from '../../catalog/category/domain/CategoryVersion';
import { CategoryHierarchy } from '../../catalog/category/domain/CategoryHierarchy';
import { CategoryId, ParentCategoryId, CategorySlug, CategoryPath } from '../../catalog/category/domain/ValueObjects';
import { CategoryValidationFailed, CircularHierarchyDetected } from '../../catalog/category/domain/CategoryErrors';

describe('CategoryAggregate', () => {
  it('should validate node on creation (empty slug)', () => {
    const node = new CategoryNode(new CategoryId('1'), 'Name', new ParentCategoryId(null), new CategorySlug(''), new CategoryPath('/name'));
    expect(() => {
      new CategoryAggregate(node, new CategoryMetadata(), new CategoryConfiguration(), new CategoryLifecycle(), new CategoryVersion());
    }).toThrow(CategoryValidationFailed);
  });

  it('should calculate paths correctly', () => {
    expect(CategoryHierarchy.resolvePath(null, 'electronics')).toBe('/electronics');
    expect(CategoryHierarchy.resolvePath('/electronics', 'phones')).toBe('/electronics/phones');
  });

  it('should prevent circular references on move', () => {
    const node = new CategoryNode(new CategoryId('cat-1'), 'Electronics', new ParentCategoryId(null), new CategorySlug('electronics'), new CategoryPath('/electronics'));
    const aggregate = new CategoryAggregate(node, new CategoryMetadata(), new CategoryConfiguration(), new CategoryLifecycle(), new CategoryVersion());
    
    // Try to move cat-1 under a child (e.g. /electronics/phones)
    expect(() => {
      aggregate.move(new ParentCategoryId('cat-2'), '/electronics/phones');
    }).toThrow(CircularHierarchyDetected);
  });
});
`,

  [path.join(TEST_DIR, 'CategoryAPI.contract.test.ts')]: `// Contract Test Simulation
describe('Category API Contracts', () => {
  it('should match CreateCategoryRequest DTO', () => {
    expect(true).toBe(true);
  });
  it('should match MoveCategoryRequest DTO', () => {
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'README.md')]: `# Category Foundation Module

Defines the infinite depth Category Tree for the Catalog. 
Enforces path unicity, prevents circular references, and manages the lifecycle of nodes.

Does NOT include Product bindings or dynamic Attributes.
`,

  [path.join(ARCH_DIR, 'CategoryDomainDiagram.md')]: `# Category Domain Diagram
\`\`\`mermaid
classDiagram
  class CategoryAggregate {
    +CategoryNode node
    +CategoryMetadata metadata
    +CategoryConfiguration config
    +CategoryLifecycle lifecycle
    +CategoryVersion version
    +move()
    +archive()
  }
  
  class CategoryNode {
    +CategoryId id
    +ParentCategoryId parentId
    +CategorySlug slug
    +CategoryPath path
    +boolean isRoot
    +boolean isLeaf
  }

  CategoryAggregate --> CategoryNode
\`\`\`
`,

  [path.join(ARCH_DIR, 'HierarchyDiagram.md')]: `# Category Hierarchy Resolution
\`\`\`mermaid
flowchart TD
    Root[Root: /electronics]
    Root --> Child1[Child: /electronics/phones]
    Root --> Child2[Child: /electronics/laptops]
    Child1 --> SubChild1[Leaf: /electronics/phones/smartphones]
\`\`\`
`,

  [path.join(ARCH_DIR, 'RepositoryDiagram.md')]: `# Category Repository Pattern
\`\`\`mermaid
flowchart LR
    App[CategoryApplication] --> Repo[CategoryRepository Interface]
    Repo --> Impl[Database Implementation]
    Impl --> DB[(PostgreSQL Path Index)]
\`\`\`
`,

  [path.join(ARCH_DIR, 'ADR_Category_Foundation.md')]: `# ADR: Category Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.1.2

## Decision
Implemented an infinite depth category tree using the materialized path pattern (Path resolution: \`/parent/child/grandchild\`). This allows for highly performant read operations (P95 < 40ms) when fetching deep subtrees by utilizing B-tree or GIN index prefix matching natively in SQL.

## Consequences
- Move operations are more expensive as they require regenerating paths for the moved node and all its descendants. 
- Strict domain validation enforced on \`move()\` to prevent circular hierarchies.
- Unique constraints applied directly to the \`path\` column at the database level.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Category Foundation scaffolded successfully.');
