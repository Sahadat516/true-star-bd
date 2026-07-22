exports.up = async function(knex) {
  await knex.schema.createTable('product_validations', table => {
    table.string('id').primary();
    table.string('target_id').notNullable().unique();
    table.jsonb('rule_set').notNullable();
    table.jsonb('latest_report').nullable();
    table.boolean('is_publish_ready').defaultTo(false);
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('product_validations');
};\n