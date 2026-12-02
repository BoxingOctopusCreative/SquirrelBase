# Implementation Plan: Squirrelbase wiki

**Branch**: `001-wiki-app` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-wiki-app/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Squirrelbase is a SvelteKit wiki. People read public spaces without an account. Private spaces are limited to invited accounts. Group spaces are limited to members of groups selected on that space. A signed-in reader can create, edit, delete, and restore pages. Only the creator of a space or group can change who has access.

The app is one SvelteKit project. PostgreSQL stores the wiki through Drizzle. Better Auth handles passwords, sessions, Discord, and reset tokens. Page bodies are Markdown. A TipTap editor provides rich text on that same Markdown. Hidden pages return the same 404 as a missing page.

## Technical Context

**Language/Version**: TypeScript on Node.js current LTS. Svelte 5 and the current SvelteKit from `sv create`.

**Primary Dependencies**: SvelteKit, Better Auth (email and password, username plugin, Discord), Drizzle ORM, `postgres.js`, TipTap with a Markdown bridge, a Markdown renderer that ignores raw HTML, and an HTML allowlist sanitizer.

**Storage**: PostgreSQL 16 or newer.

**Testing**: `sv check`, Vitest, and Playwright.

**Target Platform**: Node server (`adapter-node`) for a desktop or phone browser. No prerendered wiki pages.

**Performance Goals**: A reader sees a saved page's formatted content within 3 seconds of choosing it from the page list (SC-002). Sign-in reaches the wiki in under 1 minute (SC-005).

**Constraints**: Access filtering happens in the database query. Hidden and missing pages both return 404 with no hidden title. Passwords are hashed by Better Auth and are never stored or logged in plaintext. Secrets stay in `$app/env/private`. Session length is 30 days. Password reset links last 1 hour. Five wrong passwords pause that account for 15 minutes. Page title at most 200 characters. Body at most 200,000 characters. No file uploads and no embedded images.

**Scale/Scope**: One Squirrelbase site. Hundreds of accounts and thousands of pages on one Node process and one PostgreSQL database. Not a multi-tenant host and not a live co-editing session.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is still the unfilled template. It has no ratified principles. The example principles in that file are not gates for this project.

Gate result before research: pass. There is no ratified rule to violate.

Post-design re-check: pass. The design uses one SvelteKit app, a framework for sign-in, parameterized database access, and server-only secrets. No constitution exception is required. If a constitution is ratified later, review this plan against it before implementation.

## Project Structure

### Documentation (this feature)

```text
specs/001-wiki-app/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── access.md
│   └── routes.md
└── tasks.md             # /speckit-tasks, not created here
```

### Source Code (repository root)

```text
src/
├── hooks.server.ts
├── lib/
│   ├── server/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── access/
│   │   └── mail/
│   └── editor/
└── routes/
    ├── +page.server.ts
    ├── sign-in/
    ├── sign-up/
    ├── reset-password/
    ├── account/
    ├── groups/
    ├── spaces/
    ├── search/
    └── s/[spaceSlug]/
        ├── access/
        ├── new/
        └── [pageSlug]/
            ├── edit/
            └── history/

drizzle/
e2e/
```

**Structure Decision**: One SvelteKit app, the layout from the SvelteKit project structure guide. Server-only modules live under `src/lib/server`. The browser editor lives under `src/lib/editor` and never imports server modules. Routes match [contracts/routes.md](contracts/routes.md). Vitest tests sit next to the server modules they cover. Playwright tests live in `e2e/`.

## Complexity Tracking

No constitution violations. This section is empty.
