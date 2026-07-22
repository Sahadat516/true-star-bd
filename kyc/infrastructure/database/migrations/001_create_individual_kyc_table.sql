CREATE TABLE individual_kyc (
    id UUID PRIMARY KEY,
    seller_id UUID NOT NULL UNIQUE,
    verification_id UUID NOT NULL,
    data JSONB NOT NULL, -- Encrypted fields stored inside JSONB via SDK before persistence
    metadata JSONB DEFAULT '{}',
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_individual_kyc_seller_id ON individual_kyc(seller_id);
CREATE INDEX idx_individual_kyc_verification_id ON individual_kyc(verification_id);

CREATE TABLE individual_kyc_audit (
    id UUID PRIMARY KEY,
    kyc_id UUID NOT NULL REFERENCES individual_kyc(id),
    version INT NOT NULL,
    previous_data JSONB,
    new_data JSONB NOT NULL,
    actor UUID NOT NULL,
    correlation_id VARCHAR(100) NOT NULL,
    trace_id VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
