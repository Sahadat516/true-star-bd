-- UP
CREATE TABLE sellers (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE, -- One seller account per user
    slug VARCHAR(255) NOT NULL UNIQUE, -- Globally unique slug
    display_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    version INT NOT NULL DEFAULT 1, -- Optimistic locking
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL -- Soft delete
);

CREATE INDEX idx_sellers_user_id ON sellers(user_id);
CREATE INDEX idx_sellers_slug ON sellers(slug);
CREATE INDEX idx_sellers_status ON sellers(status);

CREATE TABLE seller_audit (
    id UUID PRIMARY KEY,
    seller_id UUID NOT NULL REFERENCES sellers(id),
    action VARCHAR(100) NOT NULL,
    changes JSONB NOT NULL,
    performed_by UUID NOT NULL, -- Identity reference
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_seller_audit_seller_id ON seller_audit(seller_id);

-- DOWN
DROP TABLE IF EXISTS seller_audit;
DROP TABLE IF EXISTS sellers;
