import type { MigrationContext, ReversibleMigration } from '../migration-types';

export class CreateDocumentsTable1769100000000 implements ReversibleMigration {
	async up({ schemaBuilder: { createTable, column } }: MigrationContext) {
		await createTable('documents')
			.withColumns(
				column('id').uuid.primary,
				column('name').varchar(256).notNull,
				column('content').text.notNull,
				column('mimeType').varchar(128).notNull.default("'text/plain'"),
				column('projectId').varchar(36).notNull,
				column('ownerId').uuid.notNull,
			)
			.withForeignKey('projectId', {
				tableName: 'project',
				columnName: 'id',
				onDelete: 'CASCADE',
			})
			.withForeignKey('ownerId', {
				tableName: 'user',
				columnName: 'id',
				onDelete: 'CASCADE',
			})
			.withIndexOn(['projectId', 'name'], true).withTimestamps;
	}

	async down({ schemaBuilder: { dropTable } }: MigrationContext) {
		await dropTable('documents');
	}
}
