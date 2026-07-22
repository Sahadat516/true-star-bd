// Knex Migration stub
exports.up = async function(knex) {
  return knex.schema.createTable('reputations', table => {
    table.string('id').primary();
    table.string('seller_id').notNullable().unique();
    table.string('store_id').notNullable();
    table.integer('trust_score').notNullable().defaultTo(100);
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.jsonb('metadata').notNullable();
    table.jsonb('future_signals');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('reputations');
};\n