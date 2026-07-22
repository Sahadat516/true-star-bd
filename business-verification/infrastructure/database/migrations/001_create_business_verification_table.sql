CREATE TABLE business_verification (
    id UUID PRIMARY KEY,
    seller_id UUID NOT NULL UNIQUE,
    profile JSONB NOT NULL,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_business_verification_seller_id ON business_verification(seller_id);

CREATE TABLE business_verification_audit (
    id UUID PRIMARY KEY,
    business_id UUID NOT NULL REFERENCES business_verification(id),
    version INT NOT NULL,
    previous_profile JSONB,
    new_profile JSONB NOT NULL,
    actor UUID NOT NULL,
    trace_id VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
