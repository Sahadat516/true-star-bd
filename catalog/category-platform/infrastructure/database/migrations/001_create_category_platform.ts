exports.up = async function(knex) {
  await knex.schema.createTable('category_platforms', table => {
    table.string('id').primary();
    table.string('category_id').notNullable().unique();
    table.jsonb('governance').notNullable();
    table.jsonb('administration').notNullable();
    table.string('publication_state').notNullable();
    table.string('approval_state').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('category_platforms');
};\n