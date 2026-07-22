export interface CreateProductRequest {
  sellerId: string;
  sellerProductId: string;
  sku: string;
  slug: string;
  catalogId: string;
  categoryId: string;
  name: string;
}

export interface UpdateProductProfileRequest {
  name: string;
  shortDescription: string;
  fullDescription: string;
}

export interface ProductResponse {
  id: string;
  sellerId: string;
  sku: string;
  slug: string;
  profile: any;
  status: string;
  version: number;
}\n