import { CreateDocumentDto, ListDocumentsQueryDto, UpdateDocumentDto } from '@n8n/api-types';
import { AuthenticatedRequest } from '@n8n/db';
import {
	Body,
	Delete,
	Get,
	Middleware,
	Param,
	Patch,
	Post,
	ProjectScope,
	Query,
	RestController,
} from '@n8n/decorators';
import { NextFunction, Response } from 'express';

import { DocumentNameConflictError } from './errors/document-name-conflict.error';
import { DocumentNotFoundError } from './errors/document-not-found.error';
import { DocumentsService } from './documents.service';

import { ConflictError } from '@/errors/response-errors/conflict.error';
import { InternalServerError } from '@/errors/response-errors/internal-server.error';
import { NotFoundError } from '@/errors/response-errors/not-found.error';
import { ProjectService } from '@/services/project.service.ee';

@RestController('/projects/:projectId/documents')
export class DocumentsController {
	constructor(
		private readonly documentsService: DocumentsService,
		private readonly projectService: ProjectService,
	) {}

	@Middleware()
	async validateProjectExists(
		req: AuthenticatedRequest<{ projectId: string }>,
		res: Response,
		next: NextFunction,
	) {
		try {
			const { projectId } = req.params;
			await this.projectService.getProject(projectId);
			next();
		} catch {
			res.status(404).send('Project not found');
		}
	}

	@Get('/')
	@ProjectScope('document:listProject')
	async listDocuments(
		req: AuthenticatedRequest<{ projectId: string }>,
		_res: Response,
		@Query query: ListDocumentsQueryDto,
	) {
		try {
			return await this.documentsService.listDocuments(req.params.projectId, query);
		} catch (e) {
			throw new InternalServerError(undefined, e);
		}
	}

	@Get('/:documentId')
	@ProjectScope('document:read')
	async getDocument(
		req: AuthenticatedRequest<{ projectId: string; documentId: string }>,
		_res: Response,
	) {
		try {
			return await this.documentsService.getDocument(req.params.projectId, req.params.documentId);
		} catch (e) {
			if (e instanceof DocumentNotFoundError) {
				throw new NotFoundError(e.message);
			}
			throw new InternalServerError(undefined, e);
		}
	}

	@Post('/')
	@ProjectScope('document:create')
	async createDocument(
		req: AuthenticatedRequest<{ projectId: string }>,
		_res: Response,
		@Body payload: CreateDocumentDto,
	) {
		try {
			return await this.documentsService.createDocument(req.params.projectId, req.user, payload);
		} catch (e) {
			if (e instanceof DocumentNameConflictError) {
				throw new ConflictError(e.message);
			}
			throw new InternalServerError(undefined, e);
		}
	}

	@Patch('/:documentId')
	@ProjectScope('document:update')
	async updateDocument(
		req: AuthenticatedRequest<{ projectId: string; documentId: string }>,
		_res: Response,
		@Body payload: UpdateDocumentDto,
	) {
		try {
			return await this.documentsService.updateDocument(
				req.params.projectId,
				req.params.documentId,
				payload,
			);
		} catch (e) {
			if (e instanceof DocumentNotFoundError) {
				throw new NotFoundError(e.message);
			}
			if (e instanceof DocumentNameConflictError) {
				throw new ConflictError(e.message);
			}
			throw new InternalServerError(undefined, e);
		}
	}

	@Delete('/:documentId')
	@ProjectScope('document:delete')
	async deleteDocument(
		req: AuthenticatedRequest<{ projectId: string; documentId: string }>,
		_res: Response,
	) {
		try {
			await this.documentsService.deleteDocument(req.params.projectId, req.params.documentId);
			return { success: true };
		} catch (e) {
			if (e instanceof DocumentNotFoundError) {
				throw new NotFoundError(e.message);
			}
			throw new InternalServerError(undefined, e);
		}
	}
}
