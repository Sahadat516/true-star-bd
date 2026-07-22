exports.up = async function(knex) {
  await knex.schema.createTable('seller_operations', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('workspace_config').notNullable();
    table.jsonb('metadata').notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_operations');
};\n