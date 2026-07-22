exports.up = async function(knex) {
  await knex.schema.createTable('product_media', table => {
    table.string('id').primary();
    table.string('product_id').notNullable();
    table.string('variant_id').nullable(); // Nullable, as media can be attached at Product root level
    table.jsonb('collections').notNullable(); // Array of MediaCollections (Assets, References, Metadata)
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Unique constraint ensuring one media registry per Product OR Variant
  // We use coalescing logic functionally, but a composite index supports fast resolution
  await knex.schema.alterTable('product_media', table => {
    table.unique(['product_id', 'variant_id']); // if variant_id is null, it's the root product media
  });

  // GIN index for search/read optimization across jsonb payload
  await knex.raw('CREATE INDEX idx_media_collections ON product_media USING GIN (collections)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('product_media');
};\n