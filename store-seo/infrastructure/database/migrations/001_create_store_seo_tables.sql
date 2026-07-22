CREATE TABLE store_seo_profiles (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL UNIQUE,
    canonical_url VARCHAR(255) NOT NULL UNIQUE,
    profile JSONB NOT NULL,
    state VARCHAR(50) NOT NULL,
    version INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE INDEX idx_store_seo_store_id ON store_seo_profiles(store_id);
CREATE INDEX idx_store_seo_canonical ON store_seo_profiles(canonical_url);

CREATE TABLE store_seo_versions (
    id UUID PRIMARY KEY,
    seo_id UUID NOT NULL REFERENCES store_seo_profiles(id),
    version_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
