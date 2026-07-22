exports.up = async function(knex) {
  await knex.schema.createTable('seller_insights', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('current_metric').notNullable();
    table.jsonb('recommendations').notNullable().defaultTo('{}');
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });

  await knex.schema.createTable('insight_snapshots', table => {
    table.string('id').primary();
    table.string('insights_id').notNullable().references('id').inTable('seller_insights');
    table.jsonb('metric').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('insight_reports', table => {
    table.string('id').primary();
    table.string('insights_id').notNullable().references('id').inTable('seller_insights');
    table.string('title').notNullable();
    table.text('summary').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('insight_reports');
  await knex.schema.dropTable('insight_snapshots');
  await knex.schema.dropTable('seller_insights');
};\n