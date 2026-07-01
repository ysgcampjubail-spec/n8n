import { Z } from 'zod-class';

import {
	documentContentSchema,
	documentMimeTypeSchema,
	documentNameSchema,
} from '../../schemas/document.schema';

export class UpdateDocumentDto extends Z.class({
	name: documentNameSchema.optional(),
	content: documentContentSchema.optional(),
	mimeType: documentMimeTypeSchema.optional(),
}) {}
