exports.up = async function(knex) {
  await knex.schema.createTable('products', table => {
    table.string('id').primary();
    table.string('seller_id').notNullable();
    table.string('seller_product_id').notNullable();
    table.string('catalog_id').notNullable();
    table.string('category_id').notNullable();
    table.string('sku').notNullable();
    table.string('slug').notNullable().unique(); // Global Unique Slug
    table.string('type').notNullable();
    table.jsonb('profile').notNullable();
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Unique constraint for SKU per seller
  await knex.schema.alterTable('products', table => {
    table.unique(['seller_id', 'sku']);
  });

  // Index for fast Category/Catalog lookups
  await knex.schema.alterTable('products', table => {
    table.index(['category_id']);
    table.index(['catalog_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('products');
};\n