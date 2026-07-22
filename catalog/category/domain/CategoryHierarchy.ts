import { CategoryNode } from './CategoryNode';
import { CircularHierarchyDetected } from './CategoryErrors';

export class CategoryHierarchy {
  static resolvePath(parentPath: string | null, slug: string): string {
    if (!parentPath) return `/${slug}`;
    return `${parentPath}/${slug}`;
  }
  
  static validateNoCircularReference(categoryId: string, newParentPath: string) {
    if (newParentPath.includes(`/${categoryId}`)) {
      throw new CircularHierarchyDetected('Category cannot be a child of itself or its descendants.');
    }
  }
}\n