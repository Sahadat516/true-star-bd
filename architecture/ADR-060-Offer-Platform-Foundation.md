# ADR-060: Offer Platform Foundation - Decoupling Offer and Product

## Status
Proposed

## Context
As we build out our decoupled Enterprise Marketplace, we are transitioning from a traditional e-commerce model to a multi-seller environment. In legacy systems, a "Product" often tightly couples catalog information (e.g., name, description, media, variants) with selling data (e.g., price, stock, seller details). This tight coupling limits our ability to scale and support a marketplace model where multiple sellers can provide the exact same product under different conditions.

To support this multi-seller paradigm effectively, we need to draw strict boundaries between what constitutes a product and what constitutes a specific seller's offer for that product.

## Decision
We will establish "Offer" as its own distinct bounded context, completely decoupled from the "Product" bounded context.

1. **Product Bounded Context**: 
   - Responsible for catalog knowledge, master data, attributes, variant structures, media (images, videos), taxonomy, and specifications.
   - Acts as the single source of truth for "what" is being sold.

2. **Offer Bounded Context**:
   - Responsible for the selling conditions, including price, available stock, seller identification, fulfillment rules, and localized conditions.
   - Acts as the single source of truth for "how" and "by whom" a product is being sold.
   - An Offer will maintain a reference to a Product ID but will not duplicate catalog data.

## Consequences

### Positive
- **Multi-Seller Capability**: Inherently supports multiple offers per product, a foundational requirement for an Enterprise Marketplace.
- **Independent Scaling**: The Offer domain typically experiences much higher volatility (price changes, inventory updates) than the Product domain. Decoupling allows us to scale the Offer services and databases independently to handle high read/write loads.
- **Team Autonomy**: Enables separate engineering squads to own, develop, and deploy the Product and Offer domains independently.

### Negative
- **Data Aggregation Complexity**: The frontend or an API Gateway/BFF (Backend for Frontend) will now need to orchestrate and join data from both the Product and Offer contexts to render complete views (e.g., on a Product Details Page).
- **Eventual Consistency**: Changes in product status (e.g., a product being deactivated) must be communicated to the Offer context via asynchronous events, introducing eventual consistency into the system.
- **Operational Overhead**: Managing an additional bounded context increases infrastructure footprint, CI/CD pipelines, and monitoring requirements.
