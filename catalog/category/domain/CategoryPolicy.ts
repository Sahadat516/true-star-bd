import { CategoryNode } from './CategoryNode';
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
}\n