import { CategoryNode } from './CategoryNode';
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
}\n