exports.up = async function(knex) {
  return knex.schema.createTable('reviews', table => {
    table.string('id').primary();
    table.string('order_reference').notNullable().unique();
    table.string('rating_reference').notNullable();
    table.string('rater_id').notNullable();
    table.string('seller_id').notNullable();
    table.string('title').notNullable();
    table.text('body').notNullable();
    table.string('seller_reply_reference');
    table.integer('helpful_count').notNullable().defaultTo(0);
    table.integer('report_count').notNullable().defaultTo(0);
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('reviews');
};\n