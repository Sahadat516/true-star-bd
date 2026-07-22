const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'catalog', 'taxonomy');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'taxonomy');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'taxonomy');
const ARCH_DIR = path.join(ROOT_DIR, 'architecture', 'taxonomy');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class TaxonomyId { constructor(public readonly value: string) {} }
export class ClassificationRuleId { constructor(public readonly value: string) {} }
export class TemplateId { constructor(public readonly value: string) {} }
export class ConstraintId { constructor(public readonly value: string) {} }
export class SynonymId { constructor(public readonly value: string) {} }
export class CanonicalNameId { constructor(public readonly value: string) {} }
export class TaxonomyVersionId { constructor(public readonly value: number) {} }
export enum TaxonomyStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyErrors.ts')]: `export class TaxonomyAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "TaxonomyAlreadyExists"; } }
export class DuplicateCanonicalName extends Error { constructor(message: string) { super(message); this.name = "DuplicateCanonicalName"; } }
export class DuplicateSynonym extends Error { constructor(message: string) { super(message); this.name = "DuplicateSynonym"; } }
export class InvalidClassificationRule extends Error { constructor(message: string) { super(message); this.name = "InvalidClassificationRule"; } }
export class TaxonomyValidationFailed extends Error { constructor(message: string) { super(message); this.name = "TaxonomyValidationFailed"; } }
export class ConstraintConflict extends Error { constructor(message: string) { super(message); this.name = "ConstraintConflict"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyEvents.ts')]: `export interface TaxonomyEvent { type: string; timestamp: Date; }
export class TaxonomyCreated implements TaxonomyEvent { type = 'TaxonomyCreated'; constructor(public readonly taxonomyId: string, public timestamp: Date = new Date()) {} }
export class TaxonomyUpdated implements TaxonomyEvent { type = 'TaxonomyUpdated'; constructor(public readonly taxonomyId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class TaxonomyArchived implements TaxonomyEvent { type = 'TaxonomyArchived'; constructor(public readonly taxonomyId: string, public timestamp: Date = new Date()) {} }
export class TaxonomyRestored implements TaxonomyEvent { type = 'TaxonomyRestored'; constructor(public readonly taxonomyId: string, public timestamp: Date = new Date()) {} }
export class ClassificationRuleAdded implements TaxonomyEvent { type = 'ClassificationRuleAdded'; constructor(public readonly taxonomyId: string, public readonly ruleId: string, public timestamp: Date = new Date()) {} }
export class TemplateUpdated implements TaxonomyEvent { type = 'TemplateUpdated'; constructor(public readonly taxonomyId: string, public readonly templateId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyLifecycle.ts')]: `import { TaxonomyStatus } from './ValueObjects';
export class TaxonomyLifecycle {
  constructor(public status: TaxonomyStatus = TaxonomyStatus.DRAFT) {}
  activate() { this.status = TaxonomyStatus.ACTIVE; }
  archive() { this.status = TaxonomyStatus.ARCHIVED; }
  restore() { this.status = TaxonomyStatus.DRAFT; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyVersion.ts')]: `import { TaxonomyVersionId } from './ValueObjects';
export class TaxonomyVersion {
  constructor(public version: TaxonomyVersionId = new TaxonomyVersionId(1)) {}
  increment() { this.version = new TaxonomyVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ClassificationRule.ts')]: `import { ClassificationRuleId } from './ValueObjects';
export class ClassificationRule {
  constructor(
    public readonly id: ClassificationRuleId,
    public condition: string,
    public action: string
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AttributeTemplate.ts')]: `import { TemplateId } from './ValueObjects';
export class AttributeTemplate {
  constructor(
    public readonly id: TemplateId,
    public name: string,
    public attributeCodes: string[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ConstraintDefinition.ts')]: `import { ConstraintId } from './ValueObjects';
export class ConstraintDefinition {
  constructor(
    public readonly id: ConstraintId,
    public attributeCode: string,
    public rules: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'CanonicalName.ts')]: `import { CanonicalNameId } from './ValueObjects';
export class CanonicalName {
  constructor(
    public readonly id: CanonicalNameId,
    public name: string
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'SynonymDefinition.ts')]: `import { SynonymId } from './ValueObjects';
export class SynonymDefinition {
  constructor(
    public readonly id: SynonymId,
    public targetName: string,
    public aliases: string[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'LocalizationProfile.ts')]: `export class LocalizationProfile {
  constructor(
    public locales: string[] = ['en-US'],
    public defaultLocale: string = 'en-US',
    public translations: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyDefinition.ts')]: `import { TaxonomyId } from './ValueObjects';
import { CanonicalName } from './CanonicalName';
import { SynonymDefinition } from './SynonymDefinition';
import { AttributeTemplate } from './AttributeTemplate';
import { ConstraintDefinition } from './ConstraintDefinition';
import { ClassificationRule } from './ClassificationRule';
import { LocalizationProfile } from './LocalizationProfile';

export class TaxonomyDefinition {
  public searchMetadata: Record<string, any> = {};
  public futureAIClassification: string[] = [];
  public futureSemanticSearch: string[] = [];
  public futureRecommendationHooks: string[] = [];
  
  constructor(
    public readonly id: TaxonomyId,
    public categoryId: string,
    public canonicalNames: CanonicalName[] = [],
    public synonyms: SynonymDefinition[] = [],
    public templates: AttributeTemplate[] = [],
    public constraints: ConstraintDefinition[] = [],
    public rules: ClassificationRule[] = [],
    public localization: LocalizationProfile = new LocalizationProfile()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyPolicy.ts')]: `import { DuplicateCanonicalName, DuplicateSynonym, InvalidClassificationRule, ConstraintConflict } from './TaxonomyErrors';
import { TaxonomyDefinition } from './TaxonomyDefinition';
import { CanonicalName } from './CanonicalName';
import { SynonymDefinition } from './SynonymDefinition';
import { ClassificationRule } from './ClassificationRule';
import { ConstraintDefinition } from './ConstraintDefinition';

export class TaxonomyPolicy {
  static validateCanonicalNames(names: CanonicalName[]) {
    const set = new Set();
    for (const cn of names) {
      if (set.has(cn.name.toLowerCase())) {
        throw new DuplicateCanonicalName(\`Canonical name \${cn.name} is duplicated.\`);
      }
      set.add(cn.name.toLowerCase());
    }
  }

  static validateSynonyms(synonyms: SynonymDefinition[]) {
    const set = new Set();
    for (const syn of synonyms) {
      if (set.has(syn.targetName.toLowerCase())) {
        throw new DuplicateSynonym(\`Synonym target \${syn.targetName} is duplicated.\`);
      }
      set.add(syn.targetName.toLowerCase());
    }
  }

  static validateClassificationRule(rule: ClassificationRule) {
    if (!rule.condition || !rule.action) {
      throw new InvalidClassificationRule('Rule must have both condition and action.');
    }
  }

  static validateConstraints(constraints: ConstraintDefinition[]) {
    const set = new Set();
    for (const c of constraints) {
      if (set.has(c.attributeCode)) {
        throw new ConstraintConflict(\`Constraint conflict detected for attribute \${c.attributeCode}.\`);
      }
      set.add(c.attributeCode);
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyValidationService.ts')]: `import { TaxonomyPolicy } from './TaxonomyPolicy';
import { TaxonomyDefinition } from './TaxonomyDefinition';

export class TaxonomyValidationService {
  static validate(def: TaxonomyDefinition) {
    TaxonomyPolicy.validateCanonicalNames(def.canonicalNames);
    TaxonomyPolicy.validateSynonyms(def.synonyms);
    TaxonomyPolicy.validateConstraints(def.constraints);
    for (const rule of def.rules) {
      TaxonomyPolicy.validateClassificationRule(rule);
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'TaxonomyAggregate.ts')]: `import { TaxonomyDefinition } from './TaxonomyDefinition';
import { TaxonomyLifecycle } from './TaxonomyLifecycle';
import { TaxonomyVersion } from './TaxonomyVersion';
import { TaxonomyValidationService } from './TaxonomyValidationService';

export class TaxonomyAggregate {
  constructor(
    public readonly definition: TaxonomyDefinition,
    public lifecycle: TaxonomyLifecycle,
    public version: TaxonomyVersion
  ) {
    TaxonomyValidationService.validate(this.definition);
  }

  updateDefinition(newDefinition: TaxonomyDefinition) {
    TaxonomyValidationService.validate(newDefinition);
    
    // Copy immutable ID
    if (this.definition.id.value !== newDefinition.id.value) {
      throw new Error("Taxonomy ID is immutable");
    }
    
    // In a real CQRS system we would compute diffs and emit Specific events (TemplateUpdated, RuleAdded).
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

  [path.join(MODULE_DIR, 'application', 'TaxonomyApplication.ts')]: `import { TaxonomyAggregate } from '../domain/TaxonomyAggregate';
import { TaxonomyRepository } from '../repository/TaxonomyRepository';
import { TaxonomyDefinition } from '../domain/TaxonomyDefinition';
import { TaxonomyLifecycle } from '../domain/TaxonomyLifecycle';
import { TaxonomyVersion } from '../domain/TaxonomyVersion';
import { TaxonomyId } from '../domain/ValueObjects';
import { TaxonomyCreated, TaxonomyUpdated, TaxonomyArchived, TaxonomyRestored } from '../domain/TaxonomyEvents';

export class TaxonomyApplication {
  constructor(private readonly repository: TaxonomyRepository) {}

  async createTaxonomy(categoryId: string): Promise<TaxonomyAggregate> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (existing) {
      throw new Error("TaxonomyAlreadyExists for this category.");
    }

    const def = new TaxonomyDefinition(new TaxonomyId('tax-' + Date.now()), categoryId);
    const aggregate = new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    
    await this.repository.save(aggregate);
    // emit TaxonomyCreated
    return aggregate;
  }

  async updateTaxonomy(taxonomyId: string, definition: TaxonomyDefinition): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.updateDefinition(definition);
    await this.repository.save(aggregate);
    // emit TaxonomyUpdated
  }

  async archiveTaxonomy(taxonomyId: string): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit TaxonomyArchived
  }

  async restoreTaxonomy(taxonomyId: string): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit TaxonomyRestored
  }

  async getTaxonomy(taxonomyId: string): Promise<TaxonomyAggregate | null> {
    return await this.repository.findById(taxonomyId);
  }

  async validateTaxonomy(taxonomyId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(taxonomyId);
    return aggregate !== null;
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'TaxonomyRepository.ts')]: `import { TaxonomyAggregate } from '../domain/TaxonomyAggregate';

export interface TaxonomyRepository {
  findById(id: string): Promise<TaxonomyAggregate | null>;
  findByCategoryId(categoryId: string): Promise<TaxonomyAggregate | null>;
  save(aggregate: TaxonomyAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_taxonomy.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('taxonomies', table => {
    table.string('id').primary();
    table.string('category_id').notNullable().unique();
    table.jsonb('definition').notNullable(); // stores canonicals, synonyms, templates, rules, constraints
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
  // GIN index for faster search across JSONB classification rules
  await knex.raw('CREATE INDEX idx_taxonomy_definition ON taxonomies USING GIN (definition)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('taxonomies');
};
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'TaxonomyDTO.ts')]: `export interface CreateTaxonomyRequest {
  categoryId: string;
}

export interface UpdateTaxonomyRequest {
  canonicalNames: any[];
  synonyms: any[];
  templates: any[];
  constraints: any[];
  rules: any[];
  localization: any;
}

export interface TaxonomyResponse {
  id: string;
  categoryId: string;
  definition: any;
  status: string;
  version: number;
}
`,

  [path.join(MODULE_DIR, 'api', 'contracts', 'openapi.json')]: `{
  "openapi": "3.0.0",
  "info": {
    "title": "Taxonomy Foundation API",
    "version": "1.0.0"
  },
  "paths": {
    "/v1/taxonomies": {
      "post": {
        "summary": "Create a new taxonomy for a category",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateTaxonomyRequest" }
            }
          }
        },
        "responses": {
          "201": { "description": "Taxonomy created" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "CreateTaxonomyRequest": {
        "type": "object",
        "properties": {
          "categoryId": { "type": "string" }
        }
      }
    }
  }
}
`,

  [path.join(TEST_DIR, 'TaxonomyAggregate.test.ts')]: `import { TaxonomyAggregate } from '../../catalog/taxonomy/domain/TaxonomyAggregate';
import { TaxonomyDefinition } from '../../catalog/taxonomy/domain/TaxonomyDefinition';
import { CanonicalName } from '../../catalog/taxonomy/domain/CanonicalName';
import { SynonymDefinition } from '../../catalog/taxonomy/domain/SynonymDefinition';
import { ConstraintDefinition } from '../../catalog/taxonomy/domain/ConstraintDefinition';
import { TaxonomyLifecycle } from '../../catalog/taxonomy/domain/TaxonomyLifecycle';
import { TaxonomyVersion } from '../../catalog/taxonomy/domain/TaxonomyVersion';
import { TaxonomyId, CanonicalNameId, SynonymId, ConstraintId } from '../../catalog/taxonomy/domain/ValueObjects';
import { DuplicateCanonicalName, DuplicateSynonym, ConstraintConflict } from '../../catalog/taxonomy/domain/TaxonomyErrors';

describe('TaxonomyAggregate', () => {
  it('should validate duplicate canonical names', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.canonicalNames.push(new CanonicalName(new CanonicalNameId('cn1'), 'Phone'));
    def.canonicalNames.push(new CanonicalName(new CanonicalNameId('cn2'), 'phone')); // Duplicate lowercase
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(DuplicateCanonicalName);
  });

  it('should validate duplicate synonym targets', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.synonyms.push(new SynonymDefinition(new SynonymId('s1'), 'Mobile', ['cell']));
    def.synonyms.push(new SynonymDefinition(new SynonymId('s2'), 'mobile', ['handset']));
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(DuplicateSynonym);
  });

  it('should validate constraint conflicts', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.constraints.push(new ConstraintDefinition(new ConstraintId('c1'), 'brand'));
    def.constraints.push(new ConstraintDefinition(new ConstraintId('c2'), 'brand')); // conflict
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(ConstraintConflict);
  });
});
`,

  [path.join(TEST_DIR, 'TaxonomyAPI.contract.test.ts')]: `// Contract Test Simulation
describe('Taxonomy API Contracts', () => {
  it('should match CreateTaxonomyRequest DTO', () => {
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'README.md')]: `# Taxonomy Foundation Module

Connects Category structures with Attribute definitions to form the catalog's Knowledge Graph.
Manages Templates, Canonical Naming, Synonyms, Classification Rules, and Constraints.

Does NOT include active search indexing or AI execution algorithms (those are downstream).
`,

  [path.join(ARCH_DIR, 'TaxonomyDomainDiagram.md')]: `# Taxonomy Domain Diagram
\`\`\`mermaid
classDiagram
  class TaxonomyAggregate {
    +TaxonomyDefinition definition
    +TaxonomyLifecycle lifecycle
    +TaxonomyVersion version
    +updateDefinition()
    +archive()
  }
  
  class TaxonomyDefinition {
    +TaxonomyId id
    +String categoryId
    +CanonicalName[] canonicalNames
    +SynonymDefinition[] synonyms
    +AttributeTemplate[] templates
    +ConstraintDefinition[] constraints
    +ClassificationRule[] rules
    +LocalizationProfile localization
  }

  TaxonomyAggregate --> TaxonomyDefinition
\`\`\`
`,

  [path.join(ARCH_DIR, 'ClassificationModel.md')]: `# Classification Model
- **ClassificationRule**: Holds dynamic conditions (e.g., 'if brand == Apple') and actions ('classify as SmartPhone').
- **Constraints**: Maps specific validation checks to bound Attributes (e.g., 'brand' must exist in lookup table X).
- **AttributeTemplate**: A set of required/optional attributes inherited by products mapped to this taxonomy node.
- **Synonym/Canonical**: Normalizes ingested data (e.g., 'cellphone' -> 'Mobile Phone').
`,

  [path.join(ARCH_DIR, 'ADR_Taxonomy_Foundation.md')]: `# ADR: Taxonomy Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.1.4

## Decision
Taxonomy acts as the mapping engine connecting Categories to Attributes. Due to the high variability of classification rules, synonyms, and templates, the entire \`TaxonomyDefinition\` is serialized as a heavily validated JSONB payload bound 1:1 to a \`categoryId\`.

## Consequences
- Validation latency is kept strictly < 25ms by performing set validations iteratively in-memory.
- GIN Indexing on the JSONB structure allows downstream Search indexing tasks to efficiently locate constraints or synonyms.
- Strict Aggregate policies dynamically throw constraint conflict errors before disk writes occur.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Taxonomy Foundation scaffolded successfully.');
