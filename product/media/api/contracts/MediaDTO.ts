export interface CreateMediaRequest {
  productId: string;
  variantId: string | null;
  collections: any[];
}

export interface ReorderCollectionRequest {
  collectionId: string;
  orderedAssetIds: string[];
}

export interface MediaResponse {
  id: string;
  productId: string;
  variantId: string | null;
  collections: any[];
  status: string;
  version: number;
}\n