import { Z } from 'zod-class';

import {
	documentContentSchema,
	documentMimeTypeSchema,
	documentNameSchema,
} from '../../schemas/document.schema';

export class CreateDocumentDto extends Z.class({
	name: documentNameSchema,
	content: documentContentSchema,
	mimeType: documentMimeTypeSchema.optional(),
}) {}
