import { CategoryAggregate } from '../../catalog/category/domain/CategoryAggregate';
import { CategoryNode } from '../../catalog/category/domain/CategoryNode';
import { CategoryMetadata } from '../../catalog/category/domain/CategoryMetadata';
import { CategoryConfiguration } from '../../catalog/category/domain/CategoryConfiguration';
import { CategoryLifecycle } from '../../catalog/category/domain/CategoryLifecycle';
import { CategoryVersion } from '../../catalog/category/domain/CategoryVersion';
import { CategoryHierarchy } from '../../catalog/category/domain/CategoryHierarchy';
import { CategoryId, ParentCategoryId, CategorySlug, CategoryPath } from '../../catalog/category/domain/ValueObjects';
import { CategoryValidationFailed, CircularHierarchyDetected } from '../../catalog/category/domain/CategoryErrors';

describe('CategoryAggregate', () => {
  it('should validate node on creation (empty slug)', () => {
    const node = new CategoryNode(new CategoryId('1'), 'Name', new ParentCategoryId(null), new CategorySlug(''), new CategoryPath('/name'));
    expect(() => {
      new CategoryAggregate(node, new CategoryMetadata(), new CategoryConfiguration(), new CategoryLifecycle(), new CategoryVersion());
    }).toThrow(CategoryValidationFailed);
  });

  it('should calculate paths correctly', () => {
    expect(CategoryHierarchy.resolvePath(null, 'electronics')).toBe('/electronics');
    expect(CategoryHierarchy.resolvePath('/electronics', 'phones')).toBe('/electronics/phones');
  });

  it('should prevent circular references on move', () => {
    const node = new CategoryNode(new CategoryId('cat-1'), 'Electronics', new ParentCategoryId(null), new CategorySlug('electronics'), new CategoryPath('/electronics'));
    const aggregate = new CategoryAggregate(node, new CategoryMetadata(), new CategoryConfiguration(), new CategoryLifecycle(), new CategoryVersion());
    
    // Try to move cat-1 under a child (e.g. /electronics/phones)
    expect(() => {
      aggregate.move(new ParentCategoryId('cat-2'), '/electronics/phones');
    }).toThrow(CircularHierarchyDetected);
  });
});\n