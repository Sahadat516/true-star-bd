exports.up = async function(knex) {
  return knex.schema.createTable('moderation_cases', table => {
    table.string('id').primary();
    table.string('target_reference').notNullable();
    table.string('reason').notNullable();
    table.string('state').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('moderation_cases');
};\n