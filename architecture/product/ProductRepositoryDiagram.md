# Product Repository Model
Maintains strict unique constraints on `(seller_id, sku)` and global uniqueness on `slug`.
JSONB powers profile and metadata objects for elasticity without schema sprawl.\n