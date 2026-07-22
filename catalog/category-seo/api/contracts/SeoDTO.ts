export interface CreateSeoProfileRequest {
  categoryId: string;
  title: string;
  description: string;
  canonicalUrl: string | null;
}

export interface UpdateSeoProfileRequest {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string | null;
  openGraph: any;
  twitterCard: any;
  structuredData: any[];
}

export interface SeoProfileResponse {
  id: string;
  categoryId: string;
  canonicalUrl: string | null;
  profileData: any;
  status: string;
  version: number;
}\n