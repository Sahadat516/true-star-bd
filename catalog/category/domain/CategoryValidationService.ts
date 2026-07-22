import { CategoryPolicy } from './CategoryPolicy';
import { CategoryNode } from './CategoryNode';

export class CategoryValidationService {
  static validate(node: CategoryNode) {
    CategoryPolicy.validateNode(node);
  }
}\n