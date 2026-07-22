import { CatalogId, CatalogReference, CatalogType } from './ValueObjects';
export class CatalogProfile {
  constructor(
    public readonly id: CatalogId,
    public readonly reference: CatalogReference,
    public readonly type: CatalogType,
    public name: string,
    public description: string
  ) {}
}\n