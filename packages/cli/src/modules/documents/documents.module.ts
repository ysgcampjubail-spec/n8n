import type { ModuleInterface } from '@n8n/decorators';
import { BackendModule, OnShutdown } from '@n8n/decorators';
import { Container } from '@n8n/di';

@BackendModule({ name: 'documents' })
export class DocumentsModule implements ModuleInterface {
	async init() {
		await import('./documents.controller');

		const { DocumentsService } = await import('./documents.service');
		await Container.get(DocumentsService).start();
	}

	@OnShutdown()
	async shutdown() {
		const { DocumentsService } = await import('./documents.service');
		await Container.get(DocumentsService).shutdown();
	}

	async entities() {
		const { Document } = await import('./documents.entity');
		return [Document];
	}
}
