CREATE TABLE verification_documents (
    id UUID PRIMARY KEY,
    uploader_id UUID NOT NULL,
    category VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    storage_bucket VARCHAR(100) NOT NULL,
    storage_key VARCHAR(255) NOT NULL,
    storage_provider VARCHAR(50) NOT NULL,
    checksum_hash VARCHAR(128) NOT NULL UNIQUE, -- Prevents identical file uploads across the system
    checksum_algo VARCHAR(20) NOT NULL,
    metadata JSONB NOT NULL,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_documents_uploader ON verification_documents(uploader_id);
CREATE INDEX idx_documents_category ON verification_documents(category);

CREATE TABLE verification_documents_audit (
    id UUID PRIMARY KEY,
    document_id UUID NOT NULL REFERENCES verification_documents(id),
    version INT NOT NULL,
    previous_metadata JSONB,
    new_metadata JSONB NOT NULL,
    actor UUID NOT NULL,
    trace_id VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
