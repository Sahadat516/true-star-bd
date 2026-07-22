exports.up = async function(knex) {
  await knex.schema.createTable('analytics_profiles', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  await knex.schema.createTable('analytics_snapshots', table => {
    table.string('id').primary();
    table.string('analytics_id').notNullable().references('id').inTable('analytics_profiles');
    table.decimal('average_rating', 3, 2).notNullable();
    table.integer('review_activity').notNullable();
    table.integer('moderation_statistics').notNullable();
    table.jsonb('rating_distribution').notNullable();
    table.jsonb('future_metrics').notNullable().defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('analytics_trends', table => {
    table.string('reference').primary();
    table.string('analytics_id').notNullable().references('id').inTable('analytics_profiles');
    table.string('description').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('analytics_trends');
  await knex.schema.dropTable('analytics_snapshots');
  await knex.schema.dropTable('analytics_profiles');
};\n