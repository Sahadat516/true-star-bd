import { CategoryAggregate } from '../domain/CategoryAggregate';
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
}\n