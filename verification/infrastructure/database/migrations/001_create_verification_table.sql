CREATE TABLE seller_verifications (
    id UUID PRIMARY KEY,
    seller_id UUID NOT NULL UNIQUE, -- Strictly one profile per seller
    type VARCHAR(50) NOT NULL,
    level VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    metadata JSONB DEFAULT '{}',
    decision JSONB DEFAULT NULL,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_verifications_seller_id ON seller_verifications(seller_id);
CREATE INDEX idx_verifications_status ON seller_verifications(status);

CREATE TABLE seller_verification_audit (
    id UUID PRIMARY KEY,
    verification_id UUID NOT NULL REFERENCES seller_verifications(id),
    version INT NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    actor UUID NOT NULL,
    correlation_id VARCHAR(100) NOT NULL,
    trace_id VARCHAR(100) NOT NULL,
    reason TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
