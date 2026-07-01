---
name: make-skills
description: Create or update Cursor Agent Skills for the n8n repo. Use when adding SKILL.md files, defining skill frontmatter, scoping skills to paths, or teaching the agent new reusable workflows.
paths:
  - .agents/skills/**
  - .cursor/skills/**
  - .claude/skills/**
---

# Make Skills

Create reusable Agent Skills that Cursor discovers automatically.

## Skill Directories

| Location | Scope |
| --- | --- |
| `.agents/skills/` | Project-level (preferred, cross-tool) |
| `.cursor/skills/` | Project-level |
| `.claude/skills/` | Project-level (Claude/Cursor compatibility) |
| `~/.agents/skills/` | User-level global |

## Folder Structure

```
.agents/skills/
└── my-skill-name/
    ├── SKILL.md          # Required
    ├── scripts/          # Optional executable helpers
    ├── references/       # Optional extra docs
    └── assets/           # Optional templates
```

Folder name must match the `name` field in frontmatter (lowercase, hyphens only).

## SKILL.md Template

```markdown
---
name: my-skill-name
description: What this skill does and when the agent should use it.
paths:
  - packages/cli/src/modules/my-feature/**
---

# My Skill Name

## When to Use

- Bullet points describing trigger conditions

## Instructions

Step-by-step guidance for the agent.
```

## Frontmatter Fields

| Field | Required | Notes |
| --- | --- | --- |
| `name` | Yes | Must match parent folder name |
| `description` | Yes | Agent uses this to decide relevance |
| `paths` | No | Glob patterns; skill only surfaces for matching files |
| `disable-model-invocation` | No | `true` = manual `/skill-name` only |
| `metadata` | No | Arbitrary key-value pairs |

## n8n-Specific Guidelines

1. Reference real file paths in the repo — verify with search before documenting
2. Link to `AGENTS.md` and package-level guides when relevant
3. Include pnpm commands for build, test, lint, typecheck
4. For backend skills, point to `scripts/backend-module/backend-module-guide.md`
5. For frontend skills, point to `packages/frontend/AGENTS.md`
6. Commit skills to git so the whole team shares them

## Existing Skills in This Repo

- `.claude/skills/create-pr/SKILL.md` — GitHub PR creation with title conventions
- `.agents/skills/documents-controller/SKILL.md` — documents REST API
- `.agents/skills/make-skills/SKILL.md` — this skill

## Subagents vs Skills

| | Skills | Subagents |
| --- | --- | --- |
| Location | `.agents/skills/*/SKILL.md` | `.cursor/agents/*.md` |
| Purpose | Reusable instructions/workflows | Focused delegated personas |
| Invoke | Auto or `/skill-name` | `@name` or agent picker |

Chat bot work uses subagent `.cursor/agents/chat-bot-agent.md` plus skills above.

## Validation Checklist

Before committing a new skill:

- [ ] Folder name matches `name` in frontmatter
- [ ] Description is specific enough for auto-selection
- [ ] Instructions are actionable, not vague
- [ ] Paths (if set) match actual files
- [ ] No duplicate skill names in the repo

## Example: Create a Package Skill

```bash
mkdir -p .agents/skills/chat-hub-api
```

Write `SKILL.md` with `paths: packages/cli/src/modules/chat-hub/**` and document endpoints from `chat-hub.controller.ts`.

Commit:

```bash
git add .agents/skills/chat-hub-api/
git commit -m "chore: Add chat-hub-api agent skill"
```
