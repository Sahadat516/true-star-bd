exports.up = async function(knex) {
  await knex.schema.createTable('taxonomies', table => {
    table.string('id').primary();
    table.string('category_id').notNullable().unique();
    table.jsonb('definition').notNullable(); // stores canonicals, synonyms, templates, rules, constraints
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
  // GIN index for faster search across JSONB classification rules
  await knex.raw('CREATE INDEX idx_taxonomy_definition ON taxonomies USING GIN (definition)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('taxonomies');
};\n