exports.up = async function(knex) {
  await knex.schema.createTable('categories', table => {
    table.string('id').primary();
    table.string('name').notNullable();
    table.string('parent_id').references('id').inTable('categories').onDelete('CASCADE');
    table.string('slug').notNullable();
    table.string('path').notNullable().unique(); // Using ltree extension in Postgres conceptually
    table.integer('sort_order').defaultTo(0);
    table.boolean('is_root').defaultTo(false);
    table.boolean('is_leaf').defaultTo(true);
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  // GIN or BTREE index on path for fast tree traversal (P95 <40ms)
  await knex.raw('CREATE INDEX idx_category_path ON categories(path)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('categories');
};\n