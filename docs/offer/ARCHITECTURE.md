# Offer Platform Architecture

## Domain Overview
The Offer Platform is responsible for managing the actual sale propositions of products. While a `Product` is a universal catalog item, an `Offer` is a specific seller's proposition to sell that product at a certain price, with specific conditions and inventory.

## Bounded Context
**Offer Platform**
- Independent of Product Core.
- References `ProductId` and `SellerId`.

## Aggregates
- **OfferAggregate**: The root entity.
- **OfferPrice**: Value object handling currency and amount.
- **OfferInventory**: Tracks stock levels (reserved vs available).
- **OfferCondition**: New, Refurbished, Used, etc.

## Dependencies
- **Upstream**: Product Platform, Seller Platform
- **Downstream**: Cart, Checkout, Order Platform
