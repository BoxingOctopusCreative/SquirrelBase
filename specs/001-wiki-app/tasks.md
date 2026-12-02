---
description: "Task list for the Squirrelbase wiki"
---

# Tasks: Squirrelbase wiki

**Input**: Design documents from `/specs/001-wiki-app/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The spec does not ask for test-first work. plan.md and quickstart.md require Vitest and Playwright, so the runners are set up in Phase 1 and the checks are written in Polish after the stories they cover.

**Organization**: Tasks are grouped by user story so each story can be implemented and checked on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: User story label (US1 through US8). Setup, Foundational, and Polish have no story label
- File paths are in every task

## Path Conventions

- SvelteKit app at the repository root: `src/`, `drizzle/`, `e2e/`
- Server-only code: `src/lib/server/`
- Browser editor: `src/lib/editor/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the SvelteKit app and add the libraries named in plan.md

- [ ] T001 Scaffold a TypeScript SvelteKit app with the Node adapter in `package.json` and `svelte.config.js`
- [ ] T002 Add Drizzle with the PostgreSQL `postgres.js` driver in `package.json`, `drizzle.config.ts`, and `src/lib/server/db/`
- [ ] T003 Add Better Auth for SvelteKit in `package.json` and `src/lib/server/auth/`
- [ ] T004 Add Vitest and Playwright via the Svelte CLI in `package.json` and `vite.config.ts`
- [ ] T005 Add TipTap, a Markdown renderer with raw HTML disabled, and an HTML allowlist sanitizer in `package.json`
- [ ] T006 Document private env vars `DATABASE_URL`, `BETTER_AUTH_SECRET`, `ORIGIN`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and SMTP settings in `.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database, sign-in library, and the shared access check. No user story starts until this phase is complete.

- [ ] T007 Create the Drizzle schema in `src/lib/server/db/schema.ts` for Better Auth `user`, `session`, `account`, and `verification`, plus wiki tables. Apply the constrained fields from data-model.md: `User.email`, `User.username`, `User.username_display`, `User security.password_failed_count`, `User security.password_locked_until`, `Session.expires_at`, `OAuth account.provider_id`, `OAuth account.account_id`, `Group.name`, `Group.creator_id`, `Group member.group_id`, `Group member.user_id`, `Space.name`, `Space.slug`, `Space.visibility`, `Space.creator_id`, `Space invite.space_id`, `Space invite.user_id`, `Space group.space_id`, `Space group.group_id`, `Page.title`, `Page.slug`, `Page.body`, `Page.version`, `Page.search_vector`, `Revision.body`, `Revision.author_username`, `Revision.version`
- [ ] T008 Generate the SQL migration from `src/lib/server/db/schema.ts` into `drizzle/`
- [ ] T009 Open the PostgreSQL client in `src/lib/server/db/index.ts`
- [ ] T010 [P] Configure Better Auth in `src/lib/server/auth/auth.ts` with email and password, the username plugin, a 30-day `Session.expires_at` from data-model.md, minimum password length 12, and `disableImplicitLinking`
- [ ] T011 [P] Implement the read predicate from `contracts/access.md` in `src/lib/server/access/can-read.ts` using `Space.visibility`, `Space invite`, and `Space group` from data-model.md
- [ ] T012 [P] Return one not-found error for a hidden space and a missing space from `src/lib/server/access/not-found.ts`
- [ ] T013 [P] Send reset mail, or log the link when SMTP is unset, from `src/lib/server/mail/send.ts`
- [ ] T014 Load the session into `event.locals` in `src/hooks.server.ts` and mount the Better Auth handler in `src/routes/api/auth/[...all]/+server.ts`
- [ ] T015 Expose the signed-in user to pages from `src/routes/+layout.server.ts`

**Checkpoint**: Schema, session, and the access predicate exist. Story work can start.

---

## Phase 3: User Story 1 - Read a published page (Priority: P1)

**Goal**: A signed-out visitor opens a public space, sees its pages, and reads a page as formatted writing.

**Independent Test**: With one saved public page, open `/` while signed out, open the page, and confirm the formatted text matches the saved Markdown.

### Implementation for User Story 1

- [ ] T016 [P] [US1] Seed one public space and one page in `src/lib/server/db/seed.ts` using `Space.visibility` and `Page.body` from data-model.md
- [ ] T017 [P] [US1] Render Markdown to an allowlisted HTML string in `src/lib/server/render/markdown.ts`, ignoring raw HTML and images, for `Page.body` from data-model.md
- [ ] T018 [US1] List readable spaces on `src/routes/+page.server.ts` and `src/routes/+page.svelte`
- [ ] T019 [US1] List pages by latest update, and show the empty state, in `src/routes/s/[spaceSlug]/+page.server.ts` and `src/routes/s/[spaceSlug]/+page.svelte`
- [ ] T020 [US1] Read one public page with `{@html}` only for the sanitized string in `src/routes/s/[spaceSlug]/[pageSlug]/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte`

**Checkpoint**: User Story 1 works from the seed data with no account.

---

## Phase 4: User Story 2 - Publish and revise a page (Priority: P1)

**Goal**: A signed-in reader creates, edits, and deletes a page in Markdown or rich text. A conflicting save is refused and the draft remains.

**Independent Test**: Sign in with a prepared account, create a page in a public space, switch editor modes before saving, save, and read it while signed out.

### Implementation for User Story 2

- [ ] T021 [P] [US2] Save a page in one transaction in `src/lib/server/pages/save.ts`, enforcing `Page.title`, `Page.slug`, `Page.body`, and `Page.version` from data-model.md
- [ ] T022 [P] [US2] Build the Markdown and TipTap editor, keeping the unsaved draft on mode switch, in `src/lib/editor/PageEditor.svelte`
- [ ] T023 [US2] Create a page from `src/routes/s/[spaceSlug]/new/+page.server.ts` and `src/routes/s/[spaceSlug]/new/+page.svelte`
- [ ] T024 [US2] Edit a page and return the newer body when `Page.version` does not match in `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.svelte`
- [ ] T025 [US2] Delete a page and its revisions from `src/routes/s/[spaceSlug]/[pageSlug]/+page.server.ts`
- [ ] T026 [US2] Send a signed-out create, edit, or delete post to sign-in and leave the stored page unchanged in `src/routes/s/[spaceSlug]/new/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.server.ts`

**Checkpoint**: Public pages can be written and read. Password screens are not required if the test session is prepared.

---

## Phase 5: User Story 3 - Sign in with email or username and a password (Priority: P1)

**Goal**: A person registers, signs in with email or username, signs out, resets a password, and changes a username.

**Independent Test**: Register, sign out, sign in with the username, sign in with the email, reject a wrong password, and complete a reset from the logged link.

### Implementation for User Story 3

- [ ] T027 [P] [US3] Validate and look up `User.username`, `User.username_display`, and `User.email` from data-model.md in `src/lib/server/auth/identity.ts`
- [ ] T028 [P] [US3] Pause password sign-in from `User security.password_failed_count` and `User security.password_locked_until` in data-model.md in `src/lib/server/auth/lockout.ts`
- [ ] T029 [US3] Register and sign in from `src/routes/sign-up/+page.server.ts` and `src/routes/sign-up/+page.svelte`
- [ ] T030 [US3] Sign in with email or username from `src/routes/sign-in/+page.server.ts` and `src/routes/sign-in/+page.svelte`, using one failure message
- [ ] T031 [US3] Sign out from `src/routes/account/+page.server.ts`
- [ ] T032 [US3] Request and consume a one-hour reset link from `src/routes/reset-password/+page.server.ts`, `src/routes/reset-password/+page.svelte`, and `src/routes/reset-password/[token]/+page.server.ts`
- [ ] T033 [US3] Change `User.username_display` from data-model.md in `src/routes/account/+page.server.ts` and `src/routes/account/+page.svelte` without rewriting older rows

**Checkpoint**: Password accounts work without Discord and without wiki edits.

---

## Phase 6: User Story 7 - See only the spaces you are allowed to read (Priority: P1)

**Goal**: Public spaces stay readable while signed out. Private and group spaces stay hidden, including in search and direct opens, until the viewer is allowed in.

**Independent Test**: Seed a public page, a private page invited only to Ada, and a group page for Keepers. Open each as Ada, as a Keepers member, as another signed-in person, and while signed out.

### Implementation for User Story 7

- [ ] T034 [US7] Filter space lists, page lists, and page reads through `src/lib/server/access/can-read.ts`, and answer with `src/lib/server/access/not-found.ts` when `Space.visibility` from data-model.md excludes the viewer
- [ ] T035 [US7] Extend `src/lib/server/db/seed.ts` with a private space, an invite, a group, a membership, and a group space
- [ ] T036 [US7] Drop access on the next request after an invite or membership is removed in `src/lib/server/access/can-read.ts`

**Checkpoint**: Hidden titles do not appear for a person who cannot read them. Creating those spaces in the UI is User Story 8.

---

## Phase 7: User Story 8 - Create a space or a group and control access (Priority: P1)

**Goal**: A signed-in person creates a space or a group. Only the creator changes invites, members, visibility, or deletes that space or group.

**Independent Test**: As Ada, create a private space and a group, invite Ben, and confirm Ben can edit pages but cannot invite Cara.

### Implementation for User Story 8

- [ ] T037 [US8] Create and delete spaces and groups in `src/lib/server/spaces/manage.ts`, enforcing `Group.name`, `Group.creator_id`, `Space.name`, `Space.slug`, `Space.visibility`, and `Space.creator_id` from data-model.md
- [ ] T038 [P] [US8] Create a public, private, or group space from `src/routes/spaces/new/+page.server.ts` and `src/routes/spaces/new/+page.svelte`, inviting the creator when `Space.visibility` is `private`
- [ ] T039 [P] [US8] Create a group and add the creator as `Group member` from `src/routes/groups/new/+page.server.ts` and `src/routes/groups/new/+page.svelte`
- [ ] T040 [US8] Invite, select groups, change visibility, and delete a space from `src/routes/s/[spaceSlug]/access/+page.server.ts` and `src/routes/s/[spaceSlug]/access/+page.svelte` using `Space invite` and `Space group` from data-model.md
- [ ] T041 [US8] Add members, remove members, and delete a group from `src/routes/groups/[groupId]/+page.server.ts` and `src/routes/groups/[groupId]/+page.svelte`
- [ ] T042 [US8] Refuse access changes from anyone except the creator, and refuse space or group creation while signed out, in `src/lib/server/spaces/manage.ts`

**Checkpoint**: Private and group spaces can be created and staffed without a site administrator.

---

## Phase 8: User Story 4 - Sign in with Discord (Priority: P2)

**Goal**: Discord creates or resumes a Squirrelbase account. It does not join a group and it does not attach itself to an existing password account because the emails match.

**Independent Test**: Approve Discord while signed out, sign in again with the same Discord user, then connect Discord to a separate password account.

### Implementation for User Story 4

- [ ] T043 [US4] Enable the Discord provider and explicit linking in `src/lib/server/auth/auth.ts` using `OAuth account.provider_id` and `OAuth account.account_id` from data-model.md
- [ ] T044 [P] [US4] Assign `User.username_display` from the Discord display name, or a unique valid username, in `src/lib/server/auth/discord-username.ts`
- [ ] T045 [US4] Start Discord sign-in and show the cancelled message from `src/routes/sign-in/+page.svelte` and `src/routes/sign-in/+page.server.ts`
- [ ] T046 [US4] Connect and disconnect Discord from `src/routes/account/+page.server.ts`, refusing disconnect when the user has no password
- [ ] T047 [US4] Add `User.email` and a password to a Discord-only account from `src/routes/account/+page.server.ts` and `src/routes/account/+page.svelte`

**Checkpoint**: Discord sign-in works beside password accounts and does not change group membership.

---

## Phase 9: User Story 5 - Review and restore an earlier version (Priority: P2)

**Goal**: Each save keeps a revision. A reader can see history. A signed-in reader can restore an older body as a new revision.

**Independent Test**: Save a page twice, open history, restore the older body, and confirm both the restored text and the full history.

### Implementation for User Story 5

- [ ] T048 [US5] Insert a `Revision` on each successful save in `src/lib/server/pages/save.ts`, copying `Revision.body`, `Revision.author_username`, and `Revision.version` from data-model.md
- [ ] T049 [US5] List revisions newest first from `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.svelte`
- [ ] T050 [US5] Restore an older body as a new revision from `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts`
- [ ] T051 [US5] Allow a signed-out visitor to read public history and refuse restore in `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts`

**Checkpoint**: History is visible to readers and restore does not erase older rows.

---

## Phase 10: User Story 6 - Find a page and follow a title link (Priority: P3)

**Goal**: Search returns only readable pages. A `[[Title]]` link stays inside the current space, and a missing title can start a new page for a signed-in reader.

**Independent Test**: Create two pages, link one title from the other, search for a word that appears on a public page and a private page, and follow a link to a missing title.

### Implementation for User Story 6

- [ ] T052 [P] [US6] Query `Page.search_vector` from data-model.md inside the read predicate in `src/lib/server/pages/search.ts`
- [ ] T053 [P] [US6] Turn `[[Page title]]` into a same-space link, and allow only `http` and `https` external links, in `src/lib/server/render/markdown.ts`
- [ ] T054 [US6] Show title and snippet results, or an empty result, from `src/routes/search/+page.server.ts` and `src/routes/search/+page.svelte`
- [ ] T055 [US6] Open the create form for a missing title in a readable space from `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` and `src/routes/s/[spaceSlug]/new/+page.server.ts`

**Checkpoint**: Search and title links cannot reveal a space the viewer cannot read.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Checks that cut across stories

- [ ] T056 [P] Add the Vitest checks from `quickstart.md` for access, username rules, the password pause, sanitized Markdown, and version conflict under `src/lib/server/`
- [ ] T057 [P] Add the Playwright scenarios from `quickstart.md` in `e2e/wiki.spec.ts`, with Discord mocked
- [ ] T058 Confirm `{@html}` in `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` receives only the sanitized string from `src/lib/server/render/markdown.ts`
- [ ] T059 Run the manual Discord and reset-mail steps in `quickstart.md` and record the result in `specs/001-wiki-app/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Start immediately
- **Foundational (Phase 2)**: Depends on Setup. Blocks every user story
- **User stories (Phase 3+)**: Depend on Foundational. Later stories can use routes from earlier ones and stay testable with seed data
- **Polish (Phase 11)**: Depends on the stories you include in the release

### User Story Dependencies

- **US1 (P1)**: After Foundational. No other story required
- **US2 (P1)**: After Foundational. Uses the public read route from US1 when you check the saved page
- **US3 (P1)**: After Foundational. No wiki story required
- **US7 (P1)**: After US1 read routes. Seed data covers private and group rows before US8 exists
- **US8 (P1)**: After US2 and US7. Page edits prove an invited member can write and cannot change access
- **US4 (P2)**: After US3 account screens
- **US5 (P2)**: After US2 save
- **US6 (P3)**: After US1 rendering and US7 filtering

### Parallel Opportunities

- T010, T011, T012, and T013 can run together after T009
- T016 and T017 can run together
- T021 and T022 can run together
- T027 and T028 can run together
- T038 and T039 can run together
- T043 and T044 can run together
- T052 and T053 can run together
- T056 and T057 can run together

### Parallel Example: User Story 2

```bash
# Together, after Foundational:
Task: "T021 Save a page in src/lib/server/pages/save.ts"
Task: "T022 Build the editor in src/lib/editor/PageEditor.svelte"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3 (US1)
3. Stop and read the seeded public page while signed out

### Incremental Delivery

1. Setup and Foundational
2. US1 read path
3. US2 writing, then US3 password accounts
4. US7 hiding and US8 space and group management
5. US4 Discord, US5 history, US6 search and title links
6. Polish and `quickstart.md`

### Parallel Team Strategy

After Foundational:

- One person can take US1 and US2
- Another can take US3, then US4
- A third can take US7 and US8 after US1 is readable

---

## Notes

- [P] tasks touch different files and do not wait on each other
- Story labels map to spec.md user stories. US7 and US8 keep their spec numbers
- Seed data lets US1 and US7 run before the create-space screens exist
- Commit after each task or a small group of tasks
- Stop at a checkpoint to check that story on its own
