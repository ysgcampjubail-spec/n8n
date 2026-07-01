import { Service } from '@n8n/di';
import { DataSource, Repository } from '@n8n/typeorm';

import { Document } from './documents.entity';

@Service()
export class DocumentsRepository extends Repository<Document> {
	constructor(dataSource: DataSource) {
		super(Document, dataSource.manager);
	}

	async findByProjectId(projectId: string, limit: number, cursor?: string): Promise<Document[]> {
		const query = this.createQueryBuilder('document')
			.where('document.projectId = :projectId', { projectId })
			.orderBy('document.createdAt', 'DESC')
			.addOrderBy('document.id', 'DESC')
			.take(limit + 1);

		if (cursor) {
			const cursorDocument = await this.findOne({ where: { id: cursor, projectId } });

			if (cursorDocument) {
				query.andWhere(
					'(document.createdAt < :createdAt OR (document.createdAt = :createdAt AND document.id < :id))',
					{
						createdAt: cursorDocument.createdAt,
						id: cursorDocument.id,
					},
				);
			}
		}

		return await query.getMany();
	}

	async findByIdAndProjectId(documentId: string, projectId: string): Promise<Document | null> {
		return await this.findOne({ where: { id: documentId, projectId } });
	}
}
