const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'seller-dashboard');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'dashboard');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'dashboard');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class DashboardId { constructor(public readonly value: string) {} }
export class LayoutId { constructor(public readonly value: string) {} }
export class WidgetId { constructor(public readonly value: string) {} }
export class SectionId { constructor(public readonly value: string) {} }
export class DashboardVersionId { constructor(public readonly value: number) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardErrors.ts')]: `export class DashboardAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "DashboardAlreadyExists"; } }
export class DuplicateWidget extends Error { constructor(message: string) { super(message); this.name = "DuplicateWidget"; } }
export class InvalidLayout extends Error { constructor(message: string) { super(message); this.name = "InvalidLayout"; } }
export class DashboardValidationFailed extends Error { constructor(message: string) { super(message); this.name = "DashboardValidationFailed"; } }
export class LayoutCorrupted extends Error { constructor(message: string) { super(message); this.name = "LayoutCorrupted"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardEvents.ts')]: `export interface DashboardEvent { type: string; timestamp: Date; }
export class DashboardCreated implements DashboardEvent { type = 'DashboardCreated'; constructor(public readonly dashboardId: string, public timestamp: Date = new Date()) {} }
export class DashboardUpdated implements DashboardEvent { type = 'DashboardUpdated'; constructor(public readonly dashboardId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class WidgetAdded implements DashboardEvent { type = 'WidgetAdded'; constructor(public readonly dashboardId: string, public readonly widgetId: string, public timestamp: Date = new Date()) {} }
export class WidgetRemoved implements DashboardEvent { type = 'WidgetRemoved'; constructor(public readonly dashboardId: string, public readonly widgetId: string, public timestamp: Date = new Date()) {} }
export class DashboardArchived implements DashboardEvent { type = 'DashboardArchived'; constructor(public readonly dashboardId: string, public timestamp: Date = new Date()) {} }
export class DashboardRestored implements DashboardEvent { type = 'DashboardRestored'; constructor(public readonly dashboardId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardLifecycle.ts')]: `export enum DashboardStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class DashboardLifecycle {
  constructor(public status: DashboardStatus = DashboardStatus.ACTIVE) {}
  archive() { this.status = DashboardStatus.ARCHIVED; }
  restore() { this.status = DashboardStatus.ACTIVE; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardVersion.ts')]: `import { DashboardVersionId } from './ValueObjects';
export class DashboardVersion {
  constructor(public version: DashboardVersionId = new DashboardVersionId(1)) {}
  increment() { this.version = new DashboardVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardProfile.ts')]: `import { DashboardId, SellerReference } from './ValueObjects';
export class DashboardProfile {
  constructor(
    public readonly id: DashboardId,
    public readonly sellerReference: SellerReference
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardWidget.ts')]: `import { WidgetId } from './ValueObjects';
export class DashboardWidget {
  constructor(
    public readonly id: WidgetId,
    public type: string,
    public isPinned: boolean = false,
    public isFavorite: boolean = false,
    public positionX: number,
    public positionY: number,
    public width: number,
    public height: number,
    public config: Record<string, any> = {}
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardSection.ts')]: `import { SectionId } from './ValueObjects';
import { DashboardWidget } from './DashboardWidget';
export class DashboardSection {
  constructor(
    public readonly id: SectionId,
    public name: string,
    public widgets: DashboardWidget[] = [],
    public orderIndex: number = 0
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardLayout.ts')]: `import { LayoutId } from './ValueObjects';
import { DashboardSection } from './DashboardSection';
export class DashboardLayout {
  public quickActions: string[] = [];
  public futureDragDropLayout: boolean = true;
  public futureWidgetMarketplace: string[] = [];
  public futureAIWidgets: boolean = false;
  public futureTeamDashboard: boolean = false;

  constructor(
    public readonly id: LayoutId,
    public sections: DashboardSection[] = []
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardMetadata.ts')]: `export class DashboardMetadata {
  constructor(
    public defaultWidgetsLoaded: boolean = true,
    public lastUpdated: Date = new Date()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardPolicy.ts')]: `import { DuplicateWidget, DashboardAlreadyExists, InvalidLayout, LayoutCorrupted } from './DashboardErrors';
import { DashboardLayout } from './DashboardLayout';

export class DashboardPolicy {
  static validateOneDashboardPerSeller(existingCount: number) {
    if (existingCount > 0) {
      throw new DashboardAlreadyExists('Seller already has a dashboard.');
    }
  }

  static validateLayoutIntegrity(layout: DashboardLayout) {
    if (!layout.sections) {
      throw new LayoutCorrupted('Layout must contain sections.');
    }
    
    const widgetIds = new Set<string>();
    for (const section of layout.sections) {
      if (section.orderIndex < 0) {
        throw new InvalidLayout('Section order index cannot be negative.');
      }
      for (const widget of section.widgets) {
        if (widgetIds.has(widget.id.value)) {
          throw new DuplicateWidget(\`Duplicate widget detected: \${widget.id.value}\`);
        }
        widgetIds.add(widget.id.value);
        if (widget.width <= 0 || widget.height <= 0) {
            throw new InvalidLayout(\`Widget \${widget.id.value} has invalid dimensions.\`);
        }
      }
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardValidationService.ts')]: `import { DashboardPolicy } from './DashboardPolicy';
import { DashboardLayout } from './DashboardLayout';

export class DashboardValidationService {
  static validate(layout: DashboardLayout) {
    DashboardPolicy.validateLayoutIntegrity(layout);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'DashboardAggregate.ts')]: `import { DashboardProfile } from './DashboardProfile';
import { DashboardLayout } from './DashboardLayout';
import { DashboardMetadata } from './DashboardMetadata';
import { DashboardLifecycle } from './DashboardLifecycle';
import { DashboardVersion } from './DashboardVersion';
import { DashboardValidationService } from './DashboardValidationService';

export class DashboardAggregate {
  constructor(
    public readonly profile: DashboardProfile,
    public layout: DashboardLayout,
    public metadata: DashboardMetadata,
    public lifecycle: DashboardLifecycle,
    public version: DashboardVersion
  ) {
    DashboardValidationService.validate(this.layout);
  }

  updateLayout(newLayout: DashboardLayout) {
    DashboardValidationService.validate(newLayout);
    this.layout = newLayout;
    this.metadata.lastUpdated = new Date();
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

  [path.join(MODULE_DIR, 'application', 'DashboardApplication.ts')]: `import { DashboardAggregate } from '../domain/DashboardAggregate';
import { DashboardRepository } from '../repository/DashboardRepository';
import { DashboardProfile } from '../domain/DashboardProfile';
import { DashboardLayout } from '../domain/DashboardLayout';
import { DashboardSection } from '../domain/DashboardSection';
import { DashboardWidget } from '../domain/DashboardWidget';
import { DashboardMetadata } from '../domain/DashboardMetadata';
import { DashboardLifecycle } from '../domain/DashboardLifecycle';
import { DashboardVersion } from '../domain/DashboardVersion';
import { DashboardPolicy } from '../domain/DashboardPolicy';
import { DashboardId, SellerReference, LayoutId, SectionId, WidgetId } from '../domain/ValueObjects';
import { DashboardCreated, DashboardUpdated, DashboardArchived, DashboardRestored } from '../domain/DashboardEvents';

export class DashboardApplication {
  constructor(private readonly repository: DashboardRepository) {}

  async createDashboard(sellerId: string): Promise<DashboardAggregate> {
    const existing = await this.repository.countBySellerId(sellerId);
    DashboardPolicy.validateOneDashboardPerSeller(existing);

    const profile = new DashboardProfile(new DashboardId('dash-' + Date.now()), new SellerReference(sellerId));
    
    // Default Layout
    const widget1 = new DashboardWidget(new WidgetId('wid-1'), 'summary_stats', true, false, 0, 0, 4, 2);
    const section1 = new DashboardSection(new SectionId('sec-1'), 'Top metrics', [widget1], 0);
    const layout = new DashboardLayout(new LayoutId('lay-1'), [section1]);
    
    const aggregate = new DashboardAggregate(
      profile, layout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion()
    );

    await this.repository.save(aggregate);
    // emit DashboardCreated
    return aggregate;
  }

  async updateDashboard(dashboardId: string, layout: DashboardLayout): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.updateLayout(layout);
    await this.repository.save(aggregate);
    // emit DashboardUpdated
  }

  async getDashboard(dashboardId: string): Promise<DashboardAggregate | null> {
    return await this.repository.findById(dashboardId);
  }

  async archiveDashboard(dashboardId: string): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit DashboardArchived
  }

  async restoreDashboard(dashboardId: string): Promise<void> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) throw new Error("Dashboard not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit DashboardRestored
  }

  async validateDashboard(dashboardId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(dashboardId);
    if (!aggregate) return false;
    try {
      DashboardPolicy.validateLayoutIntegrity(aggregate.layout);
      return true;
    } catch {
      return false;
    }
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'DashboardRepository.ts')]: `import { DashboardAggregate } from '../domain/DashboardAggregate';

export interface DashboardRepository {
  findById(id: string): Promise<DashboardAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: DashboardAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_dashboard.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('seller_dashboards', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('layout').notNullable();
    table.jsonb('metadata').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_dashboards');
};
`,

  [path.join(TEST_DIR, 'DashboardAggregate.test.ts')]: `import { DashboardAggregate } from '../../seller-dashboard/domain/DashboardAggregate';
import { DashboardProfile } from '../../seller-dashboard/domain/DashboardProfile';
import { DashboardLayout } from '../../seller-dashboard/domain/DashboardLayout';
import { DashboardSection } from '../../seller-dashboard/domain/DashboardSection';
import { DashboardWidget } from '../../seller-dashboard/domain/DashboardWidget';
import { DashboardMetadata } from '../../seller-dashboard/domain/DashboardMetadata';
import { DashboardLifecycle } from '../../seller-dashboard/domain/DashboardLifecycle';
import { DashboardVersion } from '../../seller-dashboard/domain/DashboardVersion';
import { DashboardId, SellerReference, LayoutId, SectionId, WidgetId } from '../../seller-dashboard/domain/ValueObjects';
import { DuplicateWidget, InvalidLayout } from '../../seller-dashboard/domain/DashboardErrors';

describe('DashboardAggregate', () => {
  it('should validate layout configuration on creation', () => {
    const profile = new DashboardProfile(new DashboardId('1'), new SellerReference('sel1'));
    
    // Invalid widget dimensions
    const widget1 = new DashboardWidget(new WidgetId('w1'), 'stat', false, false, 0, 0, -1, 0); 
    const section1 = new DashboardSection(new SectionId('s1'), 'Sec', [widget1]);
    const invalidLayout = new DashboardLayout(new LayoutId('l1'), [section1]);
    
    expect(() => {
      new DashboardAggregate(profile, invalidLayout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion());
    }).toThrow(InvalidLayout);
  });

  it('should prevent duplicate widgets across sections', () => {
    const profile = new DashboardProfile(new DashboardId('1'), new SellerReference('sel1'));
    
    const widget1 = new DashboardWidget(new WidgetId('w1'), 'stat', false, false, 0, 0, 1, 1);
    const widget2 = new DashboardWidget(new WidgetId('w1'), 'graph', false, false, 1, 1, 1, 1); // Duplicate ref
    
    const section1 = new DashboardSection(new SectionId('s1'), 'Sec1', [widget1]);
    const section2 = new DashboardSection(new SectionId('s2'), 'Sec2', [widget2]);
    const layout = new DashboardLayout(new LayoutId('l1'), [section1, section2]);
    
    expect(() => {
      new DashboardAggregate(profile, layout, new DashboardMetadata(), new DashboardLifecycle(), new DashboardVersion());
    }).toThrow(DuplicateWidget);
  });
});
`,

  [path.join(DOCS_DIR, 'DashboardDomainDiagram.md')]: `# Dashboard Domain Diagram
\`\`\`mermaid
classDiagram
  class DashboardAggregate {
    +DashboardProfile profile
    +DashboardLayout layout
    +DashboardMetadata metadata
    +DashboardLifecycle lifecycle
    +DashboardVersion version
    +updateLayout()
    +archive()
  }
  
  class DashboardLayout {
    +DashboardSection[] sections
    +String[] quickActions
  }
  
  class DashboardSection {
    +DashboardWidget[] widgets
    +Number orderIndex
  }
  
  class DashboardWidget {
    +WidgetId id
    +Boolean isPinned
    +Boolean isFavorite
    +Number positionX
    +Number positionY
  }

  DashboardAggregate --> DashboardLayout
  DashboardLayout --> DashboardSection
  DashboardSection --> DashboardWidget
\`\`\`
`,

  [path.join(DOCS_DIR, 'WidgetModel.md')]: `# Widget Model
- **DashboardWidget**: A discrete, configurable UI component mapped to grid coordinates.
- **Section**: Logical grouping for widgets, useful for separating concerns (e.g. "Sales Metrics" vs "Recent Activity").
- **Pinned/Favorite**: Booleans stored natively on the widget for rendering priority.
- **Future Ready**: Drag & Drop states, marketplace imports, and AI-driven widget behaviors are mapped in the layout class.
`,

  [path.join(DOCS_DIR, 'LayoutDiagram.md')]: `# Dashboard Layout Lifecycle
\`\`\`mermaid
stateDiagram-v2
    [*] --> DefaultLayout : Create Dashboard
    DefaultLayout --> CustomLayout : Update Layout (Drag/Drop)
    CustomLayout --> CustomLayout : Add/Remove Widget
    CustomLayout --> ARCHIVED : Archive Dashboard
\`\`\`
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Seller Dashboard Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.2

## Decision
Extracted Dashboard responsibilities strictly into \`seller-dashboard\` domain, preventing layout logic from bloat within \`seller-operations\`. Validations operate recursively across Layouts -> Sections -> Widgets.

## Consequences
- Widgets are stored as JSONB array structures. 
- Validation logic blocks duplicate widgets via Set iterations over \`widgetId\` across all sections.
- Strict P95 SLAs (<50ms Dashboard Load) necessitate loading the entire \`DashboardAggregate\` with zero N+1 relational queries.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Seller Dashboard Foundation scaffolded successfully.');
