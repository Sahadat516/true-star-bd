exports.up = async function(knex) {
  await knex.schema.createTable('seller_notifications', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable();
    table.string('inbox_id').notNullable();
    table.string('title').notNullable();
    table.text('body').notNullable();
    table.string('category').notNullable();
    table.integer('priority').notNullable();
    table.boolean('is_read').notNullable().defaultTo(false);
    table.jsonb('future_attributes').defaultTo('{}');
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
  // Create index for fast inbox query P95 <30ms
  await knex.raw('CREATE INDEX idx_notifications_inbox ON seller_notifications(inbox_id)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_notifications');
};\n