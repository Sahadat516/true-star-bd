CREATE TABLE stores (
    id UUID PRIMARY KEY,
    seller_id UUID NOT NULL,
    slug VARCHAR(60) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    type VARCHAR(50),
    state VARCHAR(50) NOT NULL,
    visibility JSONB NOT NULL,
    metadata JSONB NOT NULL,
    version INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_stores_seller_id ON stores(seller_id);
CREATE UNIQUE INDEX idx_stores_slug ON stores(slug);

CREATE TABLE store_versions (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL REFERENCES stores(id),
    version_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
