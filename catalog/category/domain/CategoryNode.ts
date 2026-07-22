import { CategoryId, ParentCategoryId, CategorySlug, CategoryPath } from './ValueObjects';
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
}\n