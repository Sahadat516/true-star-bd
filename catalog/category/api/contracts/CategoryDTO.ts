export interface CreateCategoryRequest {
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
}\n