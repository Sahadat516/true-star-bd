exports.up = async function(knex) {
  await knex.schema.createTable('seller_activities', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable();
    table.string('action').notNullable();
    table.string('resource').notNullable();
    table.jsonb('metadata').notNullable().defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
  // Create index for fast timeline query P95 <40ms
  await knex.raw('CREATE INDEX idx_activity_timeline ON seller_activities(seller_reference, created_at DESC)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_activities');
};\n