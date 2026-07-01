---
name: documents-controller
description: Work with the n8n documents REST API and backend module. Use when creating, reading, updating, or deleting project documents, adding document endpoints, migrations, scopes, or integrating documents with chat bots and RAG workflows.
paths:
  - packages/cli/src/modules/documents/**
  - packages/@n8n/api-types/src/dto/documents/**
  - packages/@n8n/api-types/src/schemas/document.schema.ts
  - packages/@n8n/db/src/migrations/common/*Documents*
---

# Documents Controller

Backend module for project-scoped text documents used by chat bots and knowledge-base workflows.

## Module Location

```
packages/cli/src/modules/documents/
├── documents.module.ts
├── documents.controller.ts
├── documents.service.ts
├── documents.repository.ts
├── documents.entity.ts
└── errors/
```

## REST Endpoints

All routes require authentication and project membership.

| Method | Path | Scope | Description |
| --- | --- | --- | --- |
| `GET` | `/projects/:projectId/documents` | `document:listProject` | List documents (cursor pagination) |
| `GET` | `/projects/:projectId/documents/:documentId` | `document:read` | Get one document |
| `POST` | `/projects/:projectId/documents` | `document:create` | Create document |
| `PATCH` | `/projects/:projectId/documents/:documentId` | `document:update` | Update document |
| `DELETE` | `/projects/:projectId/documents/:documentId` | `document:delete` | Delete document |

## Request / Response Shapes

### Create (`CreateDocumentDto`)

```json
{
  "name": "faq.txt",
  "content": "Document body text",
  "mimeType": "text/plain"
}
```

### Update (`UpdateDocumentDto`)

All fields optional: `name`, `content`, `mimeType`.

### List query (`ListDocumentsQueryDto`)

- `limit` — 1–100, default 50
- `cursor` — UUID of last item from previous page

### Response (`DocumentDto`)

```json
{
  "id": "uuid",
  "name": "faq.txt",
  "content": "...",
  "mimeType": "text/plain",
  "projectId": "project-uuid",
  "ownerId": "user-uuid",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

## Database

- Table: `documents`
- Migration: `packages/@n8n/db/src/migrations/common/1769100000000-CreateDocumentsTable.ts`
- Unique index on `(projectId, name)`

## Permissions

Resource: `document` in `packages/@n8n/permissions/src/constants.ee.ts`

Scopes: `create`, `read`, `update`, `delete`, `list`, `listProject`

Assigned to project admin, editor, owner (full) and viewer (read + listProject).

## Adding Features

1. Add DTOs in `packages/@n8n/api-types/src/dto/documents/`
2. Export from `packages/@n8n/api-types/src/dto/index.ts` and `index.ts`
3. Implement logic in `DocumentsService`, expose via `DocumentsController`
4. Add migration if schema changes
5. Update scopes in `packages/@n8n/permissions/` if new operations needed
6. Run `pnpm typecheck` in `packages/cli` and `packages/@n8n/api-types`

## Error Handling

| Error class | HTTP status |
| --- | --- |
| `DocumentNotFoundError` | 404 |
| `DocumentNameConflictError` | 409 |

Use `UnexpectedError`, `OperationalError`, or `UserError` — not deprecated `ApplicationError`.

## Testing

Manual curl example (replace token and IDs):

```bash
curl -X POST "http://localhost:5678/projects/{projectId}/documents" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"name":"sample.txt","content":"Hello from chat bot knowledge base"}'
```

## Chat Bot Integration

Documents feed RAG pipelines:

1. Upload source text via documents API
2. Workflow reads document content (HTTP Request or custom node)
3. Chunk → embed → store in vector DB
4. AI Agent uses vector store tool for Q&A

Reference chat bot patterns in `packages/@n8n/ai-workflow-builder.ee/src/tools/best-practices/chatbot.ts`.
