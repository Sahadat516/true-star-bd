# Identity Integration Guide

## Contract Segregation
To prevent tight coupling between the `Seller` and `Identity/User` modules, we utilize Interface-based contracts.

```mermaid
classDiagram
    class RegisterSeller {
        +execute(id, userId)
    }
    class SellerIdentityService {
        +verifyIdentityAndEligibility(userId)
    }
    class IdentityLookupContract {
        <<interface>>
        +getUserById(userId)
    }
    class UserStatusContract {
        <<interface>>
        +isEligibleForSelling(userId)
    }
    
    RegisterSeller --> SellerIdentityService
    SellerIdentityService --> IdentityLookupContract
    SellerIdentityService --> UserStatusContract
```

## Sequence Flow: Registration

```mermaid
sequenceDiagram
    participant Client
    participant RegisterSeller
    participant SellerRepository
    participant SellerIdentityService
    participant IdentityAdapter (Impl)
    
    Client->>RegisterSeller: execute(userId, slug...)
    RegisterSeller->>SellerRepository: findByUserId(userId)
    alt duplicate
        SellerRepository-->>RegisterSeller: returns existing
        RegisterSeller-->>Client: throws DuplicateSellerRegistration
    else not duplicate
        RegisterSeller->>SellerIdentityService: verifyIdentityAndEligibility(userId)
        SellerIdentityService->>IdentityAdapter (Impl): getUserById(userId)
        IdentityAdapter (Impl)-->>SellerIdentityService: UserReference
        SellerIdentityService->>IdentityAdapter (Impl): isEligibleForSelling(userId)
        IdentityAdapter (Impl)-->>SellerIdentityService: true
        RegisterSeller->>SellerRepository: create(SellerAggregate)
        RegisterSeller-->>Client: Success
    end
```
