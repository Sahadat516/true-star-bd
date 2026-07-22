const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'seller-operations');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'operations');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'operations');

const DIRS = [
  path.join(MODULE_DIR, 'domain'),
  path.join(MODULE_DIR, 'application'),
  path.join(MODULE_DIR, 'repository'),
  path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations'),
  TEST_DIR,
  DOCS_DIR
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const FILES = {
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class OperationsId { constructor(public readonly value: string) {} }
export class DashboardId { constructor(public readonly value: string) {} }
export class WorkspaceId { constructor(public readonly value: string) {} }
export class WidgetReference { constructor(public readonly value: string) {} }
export class OperationsVersionId { constructor(public readonly value: number) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsErrors.ts')]: `export class OperationsProfileAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "OperationsProfileAlreadyExists"; } }
export class DuplicateWorkspace extends Error { constructor(message: string) { super(message); this.name = "DuplicateWorkspace"; } }
export class InvalidDashboardConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidDashboardConfiguration"; } }
export class OperationsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "OperationsValidationFailed"; } }
export class WorkspaceCorrupted extends Error { constructor(message: string) { super(message); this.name = "WorkspaceCorrupted"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsEvents.ts')]: `export interface OperationsEvent { type: string; timestamp: Date; }
export class OperationsProfileCreated implements OperationsEvent { type = 'OperationsProfileCreated'; constructor(public readonly operationsId: string, public timestamp: Date = new Date()) {} }
export class OperationsProfileUpdated implements OperationsEvent { type = 'OperationsProfileUpdated'; constructor(public readonly operationsId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class WorkspaceConfigured implements OperationsEvent { type = 'WorkspaceConfigured'; constructor(public readonly operationsId: string, public readonly workspaceId: string, public timestamp: Date = new Date()) {} }
export class OperationsArchived implements OperationsEvent { type = 'OperationsArchived'; constructor(public readonly operationsId: string, public timestamp: Date = new Date()) {} }
export class OperationsRestored implements OperationsEvent { type = 'OperationsRestored'; constructor(public readonly operationsId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsLifecycle.ts')]: `export enum OperationsStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class OperationsLifecycle {
  constructor(public status: OperationsStatus = OperationsStatus.ACTIVE) {}
  archive() { this.status = OperationsStatus.ARCHIVED; }
  restore() { this.status = OperationsStatus.ACTIVE; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsVersion.ts')]: `import { OperationsVersionId } from './ValueObjects';
export class OperationsVersion {
  constructor(public version: OperationsVersionId = new OperationsVersionId(1)) {}
  increment() { this.version = new OperationsVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsProfile.ts')]: `import { OperationsId, SellerReference } from './ValueObjects';
export class OperationsProfile {
  constructor(
    public readonly id: OperationsId,
    public readonly sellerReference: SellerReference
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'WidgetConfiguration.ts')]: `import { WidgetReference } from './ValueObjects';
export class WidgetConfiguration {
  constructor(
    public readonly reference: WidgetReference,
    public positionX: number,
    public positionY: number,
    public width: number,
    public height: number,
    public properties: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardConfiguration.ts')]: `import { DashboardId } from './ValueObjects';
import { WidgetConfiguration } from './WidgetConfiguration';
export class DashboardConfiguration {
  constructor(
    public readonly id: DashboardId,
    public name: string,
    public widgets: WidgetConfiguration[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'WorkspaceConfiguration.ts')]: `import { WorkspaceId } from './ValueObjects';
import { DashboardConfiguration } from './DashboardConfiguration';
export class WorkspaceConfiguration {
  public quickActions: string[] = [];
  public preferences: Record<string, any> = {};
  public futureMultiWorkspace: string[] = [];
  public futureAIAssistant: boolean = false;
  public futureAutomationCenter: string[] = [];

  constructor(
    public readonly id: WorkspaceId,
    public readonly name: string,
    public dashboard: DashboardConfiguration
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsMetadata.ts')]: `export class OperationsMetadata {
  constructor(
    public lastLoginAt: Date = new Date(),
    public isFirstTimeSetup: boolean = true
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsPolicy.ts')]: `import { DuplicateWorkspace, OperationsProfileAlreadyExists, InvalidDashboardConfiguration, WorkspaceCorrupted } from './OperationsErrors';
import { WorkspaceConfiguration } from './WorkspaceConfiguration';

export class OperationsPolicy {
  static validateOneProfilePerSeller(existingCount: number) {
    if (existingCount > 0) {
      throw new OperationsProfileAlreadyExists('Seller already has an operations profile.');
    }
  }

  static validateWorkspace(workspace: WorkspaceConfiguration) {
    if (!workspace.name || workspace.name.trim() === '') {
      throw new WorkspaceCorrupted('Workspace name cannot be empty.');
    }
    if (!workspace.dashboard) {
      throw new InvalidDashboardConfiguration('Workspace must have a dashboard configuration.');
    }
    const widgetNames = new Set<string>();
    workspace.dashboard.widgets.forEach(w => {
      if (widgetNames.has(w.reference.value)) {
        throw new InvalidDashboardConfiguration(\`Duplicate widget reference: \${w.reference.value}\`);
      }
      widgetNames.add(w.reference.value);
    });
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'OperationsAggregate.ts')]: `import { OperationsProfile } from './OperationsProfile';
import { WorkspaceConfiguration } from './WorkspaceConfiguration';
import { OperationsMetadata } from './OperationsMetadata';
import { OperationsLifecycle } from './OperationsLifecycle';
import { OperationsVersion } from './OperationsVersion';
import { OperationsPolicy } from './OperationsPolicy';

export class OperationsAggregate {
  constructor(
    public readonly profile: OperationsProfile,
    public workspace: WorkspaceConfiguration,
    public metadata: OperationsMetadata,
    public lifecycle: OperationsLifecycle,
    public version: OperationsVersion
  ) {
    OperationsPolicy.validateWorkspace(this.workspace);
  }

  updateWorkspace(newWorkspace: WorkspaceConfiguration) {
    OperationsPolicy.validateWorkspace(newWorkspace);
    this.workspace = newWorkspace;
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

  [path.join(MODULE_DIR, 'application', 'OperationsApplication.ts')]: `import { OperationsAggregate } from '../domain/OperationsAggregate';
import { OperationsRepository } from '../repository/OperationsRepository';
import { OperationsProfile } from '../domain/OperationsProfile';
import { WorkspaceConfiguration } from '../domain/WorkspaceConfiguration';
import { DashboardConfiguration } from '../domain/DashboardConfiguration';
import { OperationsMetadata } from '../domain/OperationsMetadata';
import { OperationsLifecycle } from '../domain/OperationsLifecycle';
import { OperationsVersion } from '../domain/OperationsVersion';
import { OperationsPolicy } from '../domain/OperationsPolicy';
import { OperationsId, SellerReference, WorkspaceId, DashboardId } from '../domain/ValueObjects';
import { OperationsProfileCreated, OperationsProfileUpdated, WorkspaceConfigured, OperationsArchived, OperationsRestored } from '../domain/OperationsEvents';

export class OperationsApplication {
  constructor(private readonly repository: OperationsRepository) {}

  async createOperationsProfile(sellerId: string): Promise<OperationsAggregate> {
    const existing = await this.repository.countBySellerId(sellerId);
    OperationsPolicy.validateOneProfilePerSeller(existing);

    const profile = new OperationsProfile(new OperationsId('ops-' + Date.now()), new SellerReference(sellerId));
    
    const dashboard = new DashboardConfiguration(new DashboardId('dash-1'), 'Default Dashboard', []);
    const workspace = new WorkspaceConfiguration(new WorkspaceId('ws-1'), 'Main Workspace', dashboard);
    
    const aggregate = new OperationsAggregate(
      profile, workspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion()
    );

    await this.repository.save(aggregate);
    // emit OperationsProfileCreated
    return aggregate;
  }

  async updateOperationsProfile(operationsId: string, workspace: WorkspaceConfiguration): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.updateWorkspace(workspace);
    await this.repository.save(aggregate);
    // emit OperationsProfileUpdated
    // emit WorkspaceConfigured
  }

  async getOperationsProfile(operationsId: string): Promise<OperationsAggregate | null> {
    return await this.repository.findById(operationsId);
  }

  async archiveOperationsProfile(operationsId: string): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit OperationsArchived
  }

  async restoreOperationsProfile(operationsId: string): Promise<void> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) throw new Error("Operations profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit OperationsRestored
  }

  async validateOperationsProfile(operationsId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(operationsId);
    if (!aggregate) return false;
    try {
      OperationsPolicy.validateWorkspace(aggregate.workspace);
      return true;
    } catch {
      return false;
    }
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'OperationsRepository.ts')]: `import { OperationsAggregate } from '../domain/OperationsAggregate';

export interface OperationsRepository {
  findById(id: string): Promise<OperationsAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: OperationsAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_operations.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('seller_operations', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('workspace_config').notNullable();
    table.jsonb('metadata').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_operations');
};
`,

  [path.join(TEST_DIR, 'OperationsAggregate.test.ts')]: `import { OperationsAggregate } from '../../seller-operations/domain/OperationsAggregate';
import { OperationsProfile } from '../../seller-operations/domain/OperationsProfile';
import { WorkspaceConfiguration } from '../../seller-operations/domain/WorkspaceConfiguration';
import { DashboardConfiguration } from '../../seller-operations/domain/DashboardConfiguration';
import { WidgetConfiguration } from '../../seller-operations/domain/WidgetConfiguration';
import { OperationsMetadata } from '../../seller-operations/domain/OperationsMetadata';
import { OperationsLifecycle } from '../../seller-operations/domain/OperationsLifecycle';
import { OperationsVersion } from '../../seller-operations/domain/OperationsVersion';
import { OperationsId, SellerReference, WorkspaceId, DashboardId, WidgetReference } from '../../seller-operations/domain/ValueObjects';
import { InvalidDashboardConfiguration, WorkspaceCorrupted } from '../../seller-operations/domain/OperationsErrors';

describe('OperationsAggregate', () => {
  it('should validate workspace configuration on creation', () => {
    const profile = new OperationsProfile(new OperationsId('1'), new SellerReference('sel1'));
    
    // Invalid empty name
    const dash = new DashboardConfiguration(new DashboardId('d1'), 'Dash');
    const invalidWorkspace = new WorkspaceConfiguration(new WorkspaceId('ws1'), '', dash);
    
    expect(() => {
      new OperationsAggregate(profile, invalidWorkspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion());
    }).toThrow(WorkspaceCorrupted);
  });

  it('should prevent duplicate widgets in dashboard', () => {
    const profile = new OperationsProfile(new OperationsId('1'), new SellerReference('sel1'));
    
    const widget1 = new WidgetConfiguration(new WidgetReference('w1'), 0, 0, 1, 1);
    const widget2 = new WidgetConfiguration(new WidgetReference('w1'), 1, 1, 1, 1); // Duplicate ref
    
    const dash = new DashboardConfiguration(new DashboardId('d1'), 'Dash', [widget1, widget2]);
    const workspace = new WorkspaceConfiguration(new WorkspaceId('ws1'), 'Valid Name', dash);
    
    expect(() => {
      new OperationsAggregate(profile, workspace, new OperationsMetadata(), new OperationsLifecycle(), new OperationsVersion());
    }).toThrow(InvalidDashboardConfiguration);
  });
});
`,

  [path.join(DOCS_DIR, 'OperationsDomainDiagram.md')]: `# Operations Domain Diagram
\`\`\`mermaid
classDiagram
  class OperationsAggregate {
    +OperationsProfile profile
    +WorkspaceConfiguration workspace
    +OperationsMetadata metadata
    +OperationsLifecycle lifecycle
    +OperationsVersion version
    +updateWorkspace()
    +archive()
  }
  
  class WorkspaceConfiguration {
    +DashboardConfiguration dashboard
    +String[] quickActions
  }
  
  class DashboardConfiguration {
    +WidgetConfiguration[] widgets
  }

  OperationsAggregate --> WorkspaceConfiguration
  WorkspaceConfiguration --> DashboardConfiguration
\`\`\`
`,

  [path.join(DOCS_DIR, 'WorkspaceModel.md')]: `# Workspace Model
- **Workspace**: The highest level construct for seller UI settings.
- **DashboardConfiguration**: Defines the layout and widget assignments for a workspace.
- **WidgetConfiguration**: A grid-based definition mapping to UI components with properties (x, y, width, height, data).
- **Quick Actions**: String references to common user actions (e.g. "CREATE_LISTING").
`,

  [path.join(DOCS_DIR, 'LifecycleDiagram.md')]: `# Operations Lifecycle Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create Profile
    ACTIVE --> ACTIVE : Update Workspace
    ACTIVE --> ARCHIVED : Archive Profile
    ARCHIVED --> ACTIVE : Restore Profile
\`\`\`
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Seller Operations Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.1

## Decision
Implemented the Seller Operations Foundation specifically to manage seller workspace configurations, dashboard widgets, and UI preferences. Core domain enforces one operations profile per seller using \`OperationsPolicy.validateOneProfilePerSeller\`.

## Consequences
- Widget data is serialized into JSONB structures within \`workspace_config\`.
- \`DashboardConfiguration\` is kept isolated inside the workspace for future multi-workspace extension.
- AI Assistant and Automation Centers are reserved schema properties for subsequent sprints.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Seller Operations Foundation scaffolded successfully.');
