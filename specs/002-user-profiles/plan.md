# Implementation Plan: User profiles

**Branch**: `feature/user-profiles` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-user-profiles/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

A signed-in person can save a name, email, timezone, date format, location, and an optional profile picture. The picture bytes go to the existing S3 bucket through the upload helpers already used for page images. The account menu shows that picture. The profile lists groups and spaces the person created or belongs to, and another signed-in person only sees the memberships they can also see. Email stays on the owner's own profile.

The checkout created for this work is `002-user-profiles`. That name fails constitution II. The branch that should carry the change is `feature/user-profiles`. Rename it before a pull request.

## Technical Context

**Language/Version**: TypeScript on Node.js current LTS. Svelte 5 and SvelteKit 3 (`@sveltejs/kit` ^3.2.0). Tailwind CSS 4.

**Primary Dependencies**: The wiki stack from [the wiki plan](../001-wiki-app/plan.md): SvelteKit, Flowbite Svelte, Tailwind CSS, Better Auth, Drizzle ORM, `postgres.js`, and `@aws-sdk/client-s3`. No new UI package. No new storage package. `@lucide/svelte` stays limited to icons and is not required for the account menu once a picture or a name replaces the generic person icon.

**Storage**: PostgreSQL for profile fields and picture metadata. The existing S3 bucket for picture bytes, using `putObject`, `getObject`, and `deleteObject` in `src/lib/server/storage/s3.ts`. The secret stays `S3_SECRET_ACCESS_KEY` from `$app/env/private`. Local machine notes stay in `.specify/memory/local-testing.md`. This plan does not add any.

**Testing**: `sv check`, Vitest next to the profile and date helpers, and a Playwright check for the profile form and the account menu.

**Target Platform**: The existing Node server (`adapter-node`) and a desktop or phone browser.

**Performance Goals**: A signed-in person finishes the profile form in under 2 minutes (SC-001). Opening a profile or its picture returns within the same 3 second budget as opening a page.

**Constraints**: Picture files are PNG, JPEG, GIF, or WebP, at most 5 MB, checked with the existing `sniffImage` helper. The object key is an unguessable id and is not stored on the Better Auth user row. A signed-out request for a profile or a picture is `Not found` with no name and no bytes. Email updates stay unique ignoring case through the existing `user_email_lower` index. Dates shown to a person use that person's timezone and date format, or UTC and day month year when none is saved. Appearance stays in this browser and is not a profile column.

**Scale/Scope**: One picture per account. The same single site as the wiki plan: hundreds of accounts on one Node process and one PostgreSQL database.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution 2.2.0 is ratified. Gates:

- Change records stay clear. This plan does not write commit messages.
- Work branches use `<prefix>/<short-name>`. The branch for this change is `feature/user-profiles`. The checkout `002-user-profiles` fails this rule and must be renamed before a pull request.
- Profile controls come from Flowbite Svelte. The picture in the menu is an image, not a new component package. Icons stay on `@lucide/svelte` and this feature does not add an icon-only control.
- Picture bytes go to the existing S3 bucket. `S3_SECRET_ACCESS_KEY` stays in the environment and is not written into source or logs.
- Local machine notes stay in `.specify/memory/local-testing.md`. This plan does not add any.

Gate result before research: pass, aside from the checkout name recorded above.

Post-design re-check: pass. The design adds a profile table and reuses the S3 helpers. Database access stays parameterized. The picture route checks that the viewer is signed in before it returns bytes. The account menu uses a Flowbite button. No new UI or storage package.

## Project Structure

### Documentation (this feature)

```text
specs/002-user-profiles/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── profile.md
└── tasks.md             # /speckit-tasks, not created here
```

### Source Code (repository root)

```text
src/lib/server/
├── profile/
│   ├── profile.ts
│   ├── dates.ts
│   └── dates.spec.ts
├── storage/s3.ts          # reused, not replaced
└── db/schema.ts           # user_profile table
src/routes/
├── +layout.server.ts      # name and picture flag for the menu
├── +layout.svelte         # account menu control
├── account/               # owner edits profile fields here
└── u/[username]/
    ├── +page.server.ts
    ├── +page.svelte
    └── picture/+server.ts
```

**Structure Decision**: Stay in the one SvelteKit app. Profile rules live under `src/lib/server/profile` so routes do not each query memberships. The owner edits on the existing account page. Other people open `/u/[username]`. Picture bytes are a separate GET so the menu can request them without loading the form.

## Complexity Tracking

No constitution violations in the design. The checkout name `002-user-profiles` fails principle II and is renamed to `feature/user-profiles` before a pull request.
