export interface CreateOfferRequestDTO {
  productId: string;
  sellerId: string;
  priceAmount: number;
  currency: string;
}

export interface UpdateOfferPriceDTO {
  offerId: string;
  priceAmount: number;
  currency: string;
}

export interface OfferResponseDTO {
  id: string;
  productId: string;
  sellerId: string;
  price: {
    amount: number;
    currency: string;
  };
  status: string;
  createdAt: string;
}
