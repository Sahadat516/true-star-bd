exports.up = async function(knex) {
  await knex.schema.createTable('attributes', table => {
    table.string('id').primary();
    table.string('code').notNullable().unique();
    table.string('name').notNullable();
    table.string('type').notNullable();
    table.string('description');
    table.jsonb('metadata').notNullable();
    table.jsonb('configuration').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('attributes');
};\n