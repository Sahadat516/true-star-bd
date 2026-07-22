# Order Management Platform

## Domain Overview
The Order Platform is the central nervous system for transactions. It coordinates with the `Offer`, `Payment`, and `Catalog` platforms to ensure a seamless buying experience.

## Workflow
1. **Checkout**: Buyer selects an Offer. Order is created (`CREATED`).
2. **Payment Intent**: Payment Platform takes over. Order becomes `PAYMENT_PENDING`.
3. **Fulfillment**: Once payment is captured and split, Order is `PROCESSING`.
4. **Delivery**: Digital assets are unlocked. Order is `FULFILLED`.

## Key Aggregates
- **OrderAggregate**: Tracks order status, total price, and buyer ID.
- **OrderItem**: Tracks the specific offers included in the order.
