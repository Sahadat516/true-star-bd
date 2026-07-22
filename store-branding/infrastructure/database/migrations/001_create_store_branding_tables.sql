CREATE TABLE store_branding (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL UNIQUE,
    profile JSONB NOT NULL,
    metadata JSONB NOT NULL,
    state VARCHAR(50) NOT NULL,
    version INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_store_branding_store_id ON store_branding(store_id);

CREATE TABLE store_branding_versions (
    id UUID PRIMARY KEY,
    brand_id UUID NOT NULL REFERENCES store_branding(id),
    version_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
