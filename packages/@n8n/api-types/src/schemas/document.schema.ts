import { z } from 'zod';

const illegalCharacterRegex = /[[\]^\\/:*?"<>|]/;
const DOCUMENT_NAME_MAX_LENGTH = 256;
const DOCUMENT_CONTENT_MAX_LENGTH = 5_000_000;

export const documentNameSchema = z
	.string()
	.trim()
	.min(1, { message: 'Document name cannot be empty' })
	.max(DOCUMENT_NAME_MAX_LENGTH, {
		message: `Document name cannot be longer than ${DOCUMENT_NAME_MAX_LENGTH} characters`,
	})
	.refine((name) => !illegalCharacterRegex.test(name), {
		message: 'Document name contains invalid characters',
	});

export const documentContentSchema = z.string().max(DOCUMENT_CONTENT_MAX_LENGTH, {
	message: `Document content cannot be longer than ${DOCUMENT_CONTENT_MAX_LENGTH} characters`,
});

export const documentMimeTypeSchema = z.string().trim().min(1).max(128);

export const documentIdSchema = z.string().uuid();

export type DocumentDto = {
	id: string;
	name: string;
	content: string;
	mimeType: string;
	projectId: string;
	ownerId: string;
	createdAt: string;
	updatedAt: string;
};

export type DocumentsListResponse = {
	data: DocumentDto[];
	nextCursor: string | null;
};
