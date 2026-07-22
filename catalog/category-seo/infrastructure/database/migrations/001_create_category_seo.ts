exports.up = async function(knex) {
  await knex.schema.createTable('category_seo_profiles', table => {
    table.string('id').primary();
    table.string('category_id').notNullable().unique();
    table.string('canonical_url').unique(); // Supports DuplicateCanonicalUrl validation efficiently
    table.jsonb('profile_data').notNullable(); // stores OG, Twitter, structured data, metadata
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  // GIN index for search/read optimization across jsonb payload
  await knex.raw('CREATE INDEX idx_seo_profile_data ON category_seo_profiles USING GIN (profile_data)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('category_seo_profiles');
};\n