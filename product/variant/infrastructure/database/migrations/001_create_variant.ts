exports.up = async function(knex) {
  await knex.schema.createTable('product_variants', table => {
    table.string('id').primary();
    table.string('product_id').notNullable();
    table.string('sku').notNullable().unique();
    table.string('combination_hash').notNullable();
    table.string('type').notNullable();
    table.jsonb('selections').notNullable();
    table.jsonb('profile').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Unique constraint for attribute combinations per product
  await knex.schema.alterTable('product_variants', table => {
    table.unique(['product_id', 'combination_hash']);
  });

  // Index for fast product lookups
  await knex.schema.alterTable('product_variants', table => {
    table.index(['product_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('product_variants');
};\n