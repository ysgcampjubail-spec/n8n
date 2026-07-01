export class DocumentNameConflictError extends Error {
	constructor(message = 'Document name already exists in this project') {
		super(message);
		this.name = 'DocumentNameConflictError';
	}
}
