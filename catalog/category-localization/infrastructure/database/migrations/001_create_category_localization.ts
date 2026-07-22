exports.up = async function(knex) {
  await knex.schema.createTable('category_localizations', table => {
    table.string('id').primary();
    table.string('category_id').notNullable().unique();
    table.jsonb('localizations').notNullable(); // Array of LocalizedCategory
    table.jsonb('fallback_policy').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  // GIN index for resolving localizations by locale code inside the JSONB payload rapidly
  await knex.raw('CREATE INDEX idx_cat_loc_payload ON category_localizations USING GIN (localizations)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('category_localizations');
};\n