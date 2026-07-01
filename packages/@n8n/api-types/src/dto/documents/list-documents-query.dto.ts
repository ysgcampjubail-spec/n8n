import { Z } from 'zod-class';
import { z } from 'zod';

export class ListDocumentsQueryDto extends Z.class({
	limit: z.coerce.number().int().min(1).max(100).optional(),
	cursor: z.string().uuid().optional(),
}) {}
