// Knex Migration stub
exports.up = async function(knex) {
  return knex.schema.createTable('ratings', table => {
    table.string('id').primary();
    table.string('transaction_reference').notNullable().unique();
    table.string('rater_id').notNullable();
    table.string('seller_id').notNullable();
    table.integer('communication').notNullable();
    table.integer('delivery').notNullable();
    table.integer('product_accuracy').notNullable();
    table.integer('support').notNullable();
    table.decimal('weighted_score', 3, 2).notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('ratings');
};\n