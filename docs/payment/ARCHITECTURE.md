# Payment & Escrow Platform

## Domain Overview
The Payment Platform is highly sensitive and critical. It handles capturing fiat/crypto, splitting the revenue between the Platform (Commission) and the Seller, and routing funds to the Escrow Ledger until the order is successfully finalized.

## Aggregates
1. **PaymentAggregate**: Represents a transaction attempt (Intent -> Captured -> Split).
2. **EscrowAggregate**: Holds funds temporarily for a specific Seller against an Order.

## Business Rules
- **Platform Fee Rule**: Platform takes a dynamic percentage (e.g., 10%) from every sale.
- **Escrow Hold Rule**: Funds must stay in Escrow until the Buyer receives the digital product or 14 days pass (to prevent fraud/chargebacks).
- **Immutability**: Ledgers are append-only. You cannot delete or alter a Payment or Escrow record once written.

## Dependencies
- **Upstream**: Order Platform, Offer Platform
- **Downstream**: External Payment Gateways (Stripe, PayPal, Crypto)
