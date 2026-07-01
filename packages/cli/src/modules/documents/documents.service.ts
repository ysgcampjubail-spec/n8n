import type {
	CreateDocumentDto,
	DocumentDto,
	DocumentsListResponse,
	ListDocumentsQueryDto,
	UpdateDocumentDto,
} from '@n8n/api-types';
import { Logger } from '@n8n/backend-common';
import type { User } from '@n8n/db';
import { Service } from '@n8n/di';

import { Document } from './documents.entity';
import { DocumentsRepository } from './documents.repository';
import { DocumentNameConflictError } from './errors/document-name-conflict.error';
import { DocumentNotFoundError } from './errors/document-not-found.error';

@Service()
export class DocumentsService {
	constructor(
		private readonly documentsRepository: DocumentsRepository,
		private readonly logger: Logger,
	) {
		this.logger = this.logger.scoped('documents');
	}

	async start() {}
	async shutdown() {}

	async listDocuments(
		projectId: string,
		query: ListDocumentsQueryDto,
	): Promise<DocumentsListResponse> {
		const limit = query.limit ?? 50;
		const documents = await this.documentsRepository.findByProjectId(
			projectId,
			limit,
			query.cursor,
		);

		const hasMore = documents.length > limit;
		const data = hasMore ? documents.slice(0, limit) : documents;
		const nextCursor = hasMore ? (data[data.length - 1]?.id ?? null) : null;

		return {
			data: data.map((document) => this.toDto(document)),
			nextCursor,
		};
	}

	async getDocument(projectId: string, documentId: string): Promise<DocumentDto> {
		const document = await this.getDocumentEntity(projectId, documentId);
		return this.toDto(document);
	}

	async createDocument(
		projectId: string,
		user: User,
		payload: CreateDocumentDto,
	): Promise<DocumentDto> {
		await this.validateUniqueName(payload.name, projectId);

		const document = this.documentsRepository.create({
			name: payload.name,
			content: payload.content,
			mimeType: payload.mimeType ?? 'text/plain',
			projectId,
			ownerId: user.id,
		});

		const saved = await this.documentsRepository.save(document);
		return this.toDto(saved);
	}

	async updateDocument(
		projectId: string,
		documentId: string,
		payload: UpdateDocumentDto,
	): Promise<DocumentDto> {
		const document = await this.getDocumentEntity(projectId, documentId);

		if (payload.name !== undefined && payload.name !== document.name) {
			await this.validateUniqueName(payload.name, projectId, documentId);
			document.name = payload.name;
		}

		if (payload.content !== undefined) {
			document.content = payload.content;
		}

		if (payload.mimeType !== undefined) {
			document.mimeType = payload.mimeType;
		}

		const saved = await this.documentsRepository.save(document);
		return this.toDto(saved);
	}

	async deleteDocument(projectId: string, documentId: string): Promise<void> {
		const document = await this.getDocumentEntity(projectId, documentId);
		await this.documentsRepository.remove(document);
	}

	private async getDocumentEntity(projectId: string, documentId: string): Promise<Document> {
		const document = await this.documentsRepository.findByIdAndProjectId(documentId, projectId);

		if (!document) {
			throw new DocumentNotFoundError();
		}

		return document;
	}

	private async validateUniqueName(
		name: string,
		projectId: string,
		excludeDocumentId?: string,
	): Promise<void> {
		const existing = await this.documentsRepository.findOne({
			where: { name, projectId },
		});

		if (existing && existing.id !== excludeDocumentId) {
			throw new DocumentNameConflictError();
		}
	}

	private toDto(document: Document): DocumentDto {
		return {
			id: document.id,
			name: document.name,
			content: document.content,
			mimeType: document.mimeType,
			projectId: document.projectId,
			ownerId: document.ownerId,
			createdAt: document.createdAt.toISOString(),
			updatedAt: document.updatedAt.toISOString(),
		};
	}
}
