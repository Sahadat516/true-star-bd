exports.up = async function(knex) {
  await knex.schema.createTable('import_export_jobs', table => {
    table.string('id').primary();
    table.string('type').notNullable(); // IMPORT, EXPORT
    table.jsonb('details').notNullable(); // Mappings, DryRun flags, Batches
    table.jsonb('validation_report'); // Conflicts, validation pass/fail
    table.string('status').notNullable(); // DRAFT, QUEUED, RUNNING...
    table.integer('version').notNullable().defaultTo(1);
    table.boolean('is_deleted').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // GIN index for querying jobs by specific mapped fields or conflicts
  await knex.raw('CREATE INDEX idx_job_details ON import_export_jobs USING GIN (details)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('import_export_jobs');
};\n