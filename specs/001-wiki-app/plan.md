# Implementation Plan: Squirrelbase wiki

**Branch**: `feature/wiki-app` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-wiki-app/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Squirrelbase is a SvelteKit wiki. People read public spaces without an account. Private spaces are limited to invited accounts. Group spaces are limited to members of groups selected on that space. A signed-in reader can create, edit, delete, and restore pages. Only the creator of a space or group can change who has access.

The app is one SvelteKit project. PostgreSQL stores the wiki through Drizzle. Better Auth handles passwords, sessions, Discord, and reset tokens. Page bodies are Markdown. TipTap edits that Markdown as rich text. Flowbite Svelte and Tailwind CSS supply the other controls. An author can upload an image, which the server stores in an S3 bucket, or paste an `http` or `https` image address that the reader's browser loads. Hidden pages and hidden uploaded images return the same 404 as a missing page.

## Technical Context

**Language/Version**: TypeScript on Node.js current LTS. Svelte 5 and SvelteKit 2, as required by the project rules. Tailwind CSS 4.

**Primary Dependencies**: SvelteKit, Flowbite Svelte (`flowbite-svelte`), Tailwind CSS 4 (`@tailwindcss/vite`), Better Auth (email and password, username plugin, Discord), Drizzle ORM, `postgres.js`, TipTap with `@tiptap/markdown`, a Markdown renderer that ignores raw HTML, an HTML allowlist sanitizer, and `@aws-sdk/client-s3` for uploads. The Flowbite text-editor plugin is not used.

**Storage**: PostgreSQL 16 or newer for the wiki. An S3 bucket for uploaded image bytes. Local testing uses a Podman-managed PostgreSQL container and a Podman-managed Garage container. Production is not required to use Podman or Garage.

**Testing**: `sv check`, Vitest, and Playwright.

**Target Platform**: Node server (`adapter-node`) for a desktop or phone browser. No prerendered wiki pages.

**Performance Goals**: A reader sees a saved page's formatted content within 3 seconds of choosing it from the page list (SC-002). Sign-in reaches the wiki in under 1 minute (SC-005).

**Constraints**: Access filtering happens in the database query. Hidden and missing pages both return 404 with no hidden title. Passwords are hashed by Better Auth and are never stored or logged in plaintext. Secrets stay in `$app/env/private`. The S3 secret is `S3_SECRET_ACCESS_KEY` and is never committed or logged. Session length is 30 days. Password reset links last 1 hour. Five wrong passwords pause that account for 15 minutes. Page title at most 200 characters. Body at most 200,000 characters. Uploaded files must be PNG, JPEG, GIF, or WebP and at most 5 MB. Pasted image addresses must be `http` or `https`.

**Scale/Scope**: One Squirrelbase site. Hundreds of accounts and thousands of pages on one Node process and one PostgreSQL database. Not a multi-tenant host and not a live co-editing session.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution 2.0.0 is ratified. Gates:

- Change records are clear, concise, and relevant. This plan does not write commit messages.
- Work branches use `<prefix>/<short-name>`. This feature's branch is `feature/wiki-app`. `main` has no prefix.
- Ordinary controls come from Flowbite Svelte and Tailwind CSS. The page editor is TipTap, the one allowed extra component library, because Flowbite's editor cannot edit Markdown.
- Uploaded images go to an S3 bucket. `S3_SECRET_ACCESS_KEY` comes from the environment and is not written into source.

Gate result before research: pass.

Post-design re-check: pass. The design uses Flowbite Svelte for controls, TipTap only for the page editor, parameterized database access, and an S3 upload that checks page access before it returns bytes. The bucket secret stays in `$app/env/private`.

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
│   │   ├── mail/
│   │   └── storage/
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

No constitution violations. TipTap is the exception named in principle III, not an extra violation.
