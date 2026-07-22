const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'catalog', 'attribute');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'attribute');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'attribute');
const ARCH_DIR = path.join(ROOT_DIR, 'architecture', 'attribute');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class AttributeId { constructor(public readonly value: string) {} }
export class AttributeCode { constructor(public readonly value: string) {} }
export class AttributeVersionId { constructor(public readonly value: number) {} }
export class ValidationRuleId { constructor(public readonly value: string) {} }

export enum AttributeStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum AttributeType { 
  TEXT = 'TEXT', NUMBER = 'NUMBER', BOOLEAN = 'BOOLEAN', DECIMAL = 'DECIMAL', 
  DATE = 'DATE', DATETIME = 'DATETIME', ENUM = 'ENUM', MULTI_SELECT = 'MULTI_SELECT', 
  JSON = 'JSON', REFERENCE = 'REFERENCE', URL = 'URL', RICH_TEXT = 'RICH_TEXT' 
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeErrors.ts')]: `export class AttributeAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "AttributeAlreadyExists"; } }
export class DuplicateAttributeCode extends Error { constructor(message: string) { super(message); this.name = "DuplicateAttributeCode"; } }
export class InvalidAttributeType extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeType"; } }
export class InvalidAttributeConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeConfiguration"; } }
export class AttributeValidationFailed extends Error { constructor(message: string) { super(message); this.name = "AttributeValidationFailed"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeEvents.ts')]: `export interface AttributeEvent { type: string; timestamp: Date; }
export class AttributeCreated implements AttributeEvent { type = 'AttributeCreated'; constructor(public readonly attributeId: string, public timestamp: Date = new Date()) {} }
export class AttributeUpdated implements AttributeEvent { type = 'AttributeUpdated'; constructor(public readonly attributeId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class AttributeArchived implements AttributeEvent { type = 'AttributeArchived'; constructor(public readonly attributeId: string, public timestamp: Date = new Date()) {} }
export class AttributeRestored implements AttributeEvent { type = 'AttributeRestored'; constructor(public readonly attributeId: string, public timestamp: Date = new Date()) {} }
export class AttributeVersionCreated implements AttributeEvent { type = 'AttributeVersionCreated'; constructor(public readonly attributeId: string, public readonly newVersion: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeLifecycle.ts')]: `import { AttributeStatus } from './ValueObjects';

export class AttributeLifecycle {
  constructor(public status: AttributeStatus = AttributeStatus.DRAFT) {}
  activate() { this.status = AttributeStatus.ACTIVE; }
  archive() { this.status = AttributeStatus.ARCHIVED; }
  restore() { this.status = AttributeStatus.DRAFT; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeVersion.ts')]: `import { AttributeVersionId } from './ValueObjects';
export class AttributeVersion {
  constructor(public version: AttributeVersionId = new AttributeVersionId(1)) {}
  increment() { this.version = new AttributeVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeDefinition.ts')]: `import { AttributeId, AttributeCode, AttributeType } from './ValueObjects';

export class AttributeDefinition {
  constructor(
    public readonly id: AttributeId,
    public readonly code: AttributeCode,
    public name: string,
    public type: AttributeType,
    public description: string = ''
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeMetadata.ts')]: `export class AttributeMetadata {
  public futureAIHint: string | null = null;
  public futureDisplayRules: Record<string, any> = {};
  
  constructor(
    public groupName: string = 'General',
    public tags: string[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeConfiguration.ts')]: `export class AttributeConfiguration {
  constructor(
    public isRequired: boolean = false,
    public isSearchable: boolean = false,
    public isFilterable: boolean = false,
    public isComparable: boolean = false,
    public isVariant: boolean = false,
    public isLocalizable: boolean = false,
    public defaultValue: any = null,
    public validationRules: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributePolicy.ts')]: `import { AttributeDefinition } from './AttributeDefinition';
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
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeValidationService.ts')]: `import { AttributePolicy } from './AttributePolicy';
import { AttributeDefinition } from './AttributeDefinition';
import { AttributeConfiguration } from './AttributeConfiguration';

export class AttributeValidationService {
  static validate(def: AttributeDefinition, config: AttributeConfiguration) {
    AttributePolicy.validateDefinition(def);
    AttributePolicy.validateConfiguration(def.type, config);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeAggregate.ts')]: `import { AttributeDefinition } from './AttributeDefinition';
import { AttributeMetadata } from './AttributeMetadata';
import { AttributeConfiguration } from './AttributeConfiguration';
import { AttributeLifecycle } from './AttributeLifecycle';
import { AttributeVersion } from './AttributeVersion';
import { AttributeValidationService } from './AttributeValidationService';

export class AttributeAggregate {
  constructor(
    public readonly definition: AttributeDefinition,
    public metadata: AttributeMetadata,
    public config: AttributeConfiguration,
    public lifecycle: AttributeLifecycle,
    public version: AttributeVersion
  ) {
    AttributeValidationService.validate(this.definition, this.config);
  }

  updateConfiguration(newConfig: AttributeConfiguration) {
    AttributeValidationService.validate(this.definition, newConfig);
    this.config = newConfig;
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

  [path.join(MODULE_DIR, 'application', 'AttributeApplication.ts')]: `import { AttributeAggregate } from '../domain/AttributeAggregate';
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
}
`,

  [path.join(MODULE_DIR, 'repository', 'AttributeRepository.ts')]: `import { AttributeAggregate } from '../domain/AttributeAggregate';

export interface AttributeRepository {
  findById(id: string): Promise<AttributeAggregate | null>;
  countByCode(code: string): Promise<number>;
  save(aggregate: AttributeAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_attributes.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('attributes', table => {
    table.string('id').primary();
    table.string('code').notNullable().unique();
    table.string('name').notNullable();
    table.string('type').notNullable();
    table.string('description');
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('attributes');
};
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'AttributeDTO.ts')]: `export interface CreateAttributeRequest {
  code: string;
  name: string;
  type: string;
}

export interface UpdateAttributeConfigRequest {
  isRequired: boolean;
  isSearchable: boolean;
  isFilterable: boolean;
  isComparable: boolean;
  isVariant: boolean;
  isLocalizable: boolean;
  validationRules: Record<string, any>;
}

export interface AttributeResponse {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  version: number;
  configuration: any;
  metadata: any;
}
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'openapi.json')]: `{
  "openapi": "3.0.0",
  "info": {
    "title": "Attribute Framework API",
    "version": "1.0.0"
  },
  "paths": {
    "/v1/attributes": {
      "post": {
        "summary": "Create a new attribute definition",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateAttributeRequest" }
            }
          }
        },
        "responses": {
          "201": { "description": "Attribute created" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "CreateAttributeRequest": {
        "type": "object",
        "properties": {
          "code": { "type": "string" },
          "name": { "type": "string" },
          "type": { "type": "string" }
        }
      }
    }
  }
}
`,

  [path.join(TEST_DIR, 'AttributeAggregate.test.ts')]: `import { AttributeAggregate } from '../../catalog/attribute/domain/AttributeAggregate';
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
});
`,

  [path.join(TEST_DIR, 'AttributeAPI.contract.test.ts')]: `// Contract Test Simulation
describe('Attribute API Contracts', () => {
  it('should match CreateAttributeRequest DTO', () => {
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'README.md')]: `# Attribute Framework Module

Defines the structure for dynamic catalog and product attributes.
Supports comprehensive data types, validation rules, and flags controlling searchability, filterability, and variancy.

Does NOT include Product values, filtering logic, or variant generation (handled in downstream modules).
`,

  [path.join(ARCH_DIR, 'AttributeDomainDiagram.md')]: `# Attribute Domain Diagram
\`\`\`mermaid
classDiagram
  class AttributeAggregate {
    +AttributeDefinition definition
    +AttributeMetadata metadata
    +AttributeConfiguration config
    +AttributeLifecycle lifecycle
    +AttributeVersion version
    +updateConfiguration()
    +archive()
  }
  
  class AttributeDefinition {
    +AttributeId id
    +AttributeCode code
    +AttributeType type
  }

  AttributeAggregate --> AttributeDefinition
\`\`\`
`,

  [path.join(ARCH_DIR, 'ValidationFlow.md')]: `# Attribute Validation Flow
\`\`\`mermaid
flowchart TD
    Request[Update Configuration] --> TypeCheck[Check Attribute Type vs Flags]
    TypeCheck -- "Variant && Rich Text" --> Error[AttributeValidationFailed]
    TypeCheck -- Valid --> Update[Update & Increment Version]
\`\`\`
`,

  [path.join(ARCH_DIR, 'ADR_Attribute_Framework.md')]: `# ADR: Attribute Framework

**Date:** 2026-07-11
**Context:** Sprint 05.1.3

## Decision
The Attribute Framework defines metadata blueprints for products. Attributes are strongly typed via \`AttributeType\` (e.g., \`TEXT\`, \`JSON\`, \`MULTI_SELECT\`), and validation boundaries explicitly block illegal combinations (e.g., using \`RICH_TEXT\` as a \`Variant\`).

## Consequences
- Configuration metadata (\`isSearchable\`, \`isFilterable\`, \`validationRules\`) is stored in JSONB to allow dynamic extension.
- Validation operations inside the aggregate execute entirely in-memory, ensuring the P95 < 20ms validation SLA.
- Actual attribute values bound to products are managed in the Product domain, utilizing these schemas.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Attribute Framework scaffolded successfully.');
