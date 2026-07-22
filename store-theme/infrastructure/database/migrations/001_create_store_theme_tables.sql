CREATE TABLE store_themes (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL,
    profile JSONB NOT NULL,
    state VARCHAR(50) NOT NULL,
    version INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

-- Ensure only one Active theme exists per store at any given time
CREATE UNIQUE INDEX idx_store_themes_active_store_id ON store_themes(store_id) WHERE state = 'Active';

CREATE TABLE store_theme_versions (
    id UUID PRIMARY KEY,
    theme_id UUID NOT NULL REFERENCES store_themes(id),
    version_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
