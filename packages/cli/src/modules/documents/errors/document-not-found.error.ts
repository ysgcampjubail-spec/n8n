export class DocumentNotFoundError extends Error {
	constructor(message = 'Document not found') {
		super(message);
		this.name = 'DocumentNotFoundError';
	}
}
