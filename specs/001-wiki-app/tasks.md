# Tasks: Squirrelbase wiki

**Input**: Design documents from `/specs/001-wiki-app/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The specification does not ask for test-first work. Unit and browser checks from `quickstart.md` are in the polish phase.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: User story label (`US1` through `US10`)
- Setup, foundational, and polish tasks have no story label

## Path Conventions

One SvelteKit app at the repository root: `src/`, `drizzle/`, `e2e/`. Server modules stay in `src/lib/server`. The browser editor stays in `src/lib/editor`.

Buttons, inputs, navigation, and dialogs come from `flowbite-svelte`. The page editor is TipTap in `src/lib/editor/PageEditor.svelte`. Icons come from `@lucide/svelte`. Do not add `@flowbite-svelte-plugins/texteditor`.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the SvelteKit app and add the libraries named in plan.md

- [X] T001 Scaffold a TypeScript SvelteKit 2 app with the Node adapter in `package.json` and `svelte.config.js`, and add a root `.gitignore` covering `node_modules/`, `dist/`, `build/`, `*.log`, and `.env*`
- [X] T002 Add Drizzle with the PostgreSQL `postgres.js` driver in `package.json`, `drizzle.config.ts`, and `src/lib/server/db/`
- [X] T003 Add Better Auth for SvelteKit in `package.json` and `src/lib/server/auth/`
- [X] T004 Add Vitest and Playwright in `package.json` and `vite.config.ts`
- [X] T005 Add TipTap with `@tiptap/markdown`, a Markdown renderer that ignores raw HTML, and an HTML allowlist sanitizer in `package.json`
- [X] T006 Add `flowbite-svelte` and Tailwind CSS 4 through `@tailwindcss/vite` in `package.json`, `vite.config.ts`, and `src/app.css`
- [X] T007 Add `@aws-sdk/client-s3` in `package.json`
- [X] T008 [P] Document private env vars `DATABASE_URL`, `BETTER_AUTH_SECRET`, `ORIGIN`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, SMTP settings, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_ENDPOINT` in `.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database, sign-in library, object storage, and the shared access check. No user story starts until this phase is complete.

- [X] T009 Create the Drizzle schema in `src/lib/server/db/schema.ts` for Better Auth `user`, `session`, `account`, and `verification`, plus wiki tables. Apply the constrained fields from data-model.md: `User.email`, `User.email_verified`, `User.username`, `User.username_display`, `User security.password_failed_count`, `User security.password_locked_until`, `Session.expires_at`, `Session.token`, `OAuth account.provider_id`, `OAuth account.account_id`, `Group.name`, `Group.creator_id`, `Group member.group_id`, `Group member.user_id`, `Space.name`, `Space.slug`, `Space.visibility`, `Space.creator_id`, `Space invite.space_id`, `Space invite.user_id`, `Space group.space_id`, `Space group.group_id`, `Page.title`, `Page.slug`, `Page.body`, `Page.version`, `Page.updated_at`, `Page.search_vector`, `Revision.body`, `Revision.author_username`, `Revision.version`, `Page image.id`, `Page image.page_id`, `Page image.object_key`, `Page image.content_type`, `Page image.byte_size`
- [X] T010 Generate the SQL migration from `src/lib/server/db/schema.ts` into `drizzle/`
- [X] T011 Open the PostgreSQL client in `src/lib/server/db/index.ts`
- [X] T012 [P] Configure Better Auth in `src/lib/server/auth/auth.ts` with email and password, the username plugin, a 30-day `Session.expires_at` from data-model.md, minimum password length 12, and `disableImplicitLinking`
- [X] T013 [P] Add the read predicate from `contracts/access.md` in `src/lib/server/access/can-read.ts` using `Space.visibility`, `Space invite`, and `Space group` from data-model.md
- [X] T014 [P] Return one not-found error for a hidden space and a missing space from `src/lib/server/access/not-found.ts`
- [X] T015 [P] Send reset mail, or log the link when SMTP is unset, from `src/lib/server/mail/send.ts`
- [X] T016 [P] Open the S3 client in `src/lib/server/storage/s3.ts`, reading `S3_SECRET_ACCESS_KEY` from `$app/env/private` and never logging it
- [ ] T017 Load the session into `event.locals` in `src/hooks.server.ts` and mount the Better Auth handler in `src/routes/api/auth/[...all]/+server.ts`
- [X] T018 [P] Expose the signed-in user to pages from `src/routes/+layout.server.ts`
- [X] T019 [P] Build the site shell with `flowbite-svelte` navigation in `src/routes/+layout.svelte`

**Checkpoint**: Schema, session, storage client, and the access predicate exist. Story work can start.

---

## Phase 3: User Story 1 - Read a published page (Priority: P1)

**Goal**: A signed-out visitor opens a public space, sees its pages, and reads a page as formatted writing, including an image a reader of that page is allowed to see.

**Independent Test**: With one saved page in a public space, open Squirrelbase while signed out, open that page from the page list, and confirm the formatted writing matches what was saved.

### Implementation for User Story 1

- [X] T020 [P] [US1] Seed one public space and one page in `src/lib/server/db/seed.ts` using `Space.visibility` and `Page.body` from data-model.md
- [X] T021 [P] [US1] Render Markdown to an allowlisted HTML string in `src/lib/server/render/markdown.ts` for `Page.body` from data-model.md, ignoring raw HTML, allowing an image address only when it is this app's image route or `http`/`https`, and showing every other image address as text
- [X] T022 [US1] List readable spaces with `flowbite-svelte` controls on `src/routes/+page.server.ts` and `src/routes/+page.svelte`
- [X] T023 [US1] List pages by latest update, and show the empty state, in `src/routes/s/[spaceSlug]/+page.server.ts` and `src/routes/s/[spaceSlug]/+page.svelte`
- [X] T024 [US1] Read one public page with `{@html}` only for the sanitized string in `src/routes/s/[spaceSlug]/[pageSlug]/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte`
- [X] T025 [US1] Stream uploaded image bytes for a reader of the owning page from `src/routes/s/[spaceSlug]/images/[imageId]/+server.ts`, using `Page image.id` from data-model.md, and return the not-found result with no bytes otherwise

**Checkpoint**: User Story 1 works from the seed data with no account.

---

## Phase 4: User Story 2 - Publish and revise a page (Priority: P1)

**Goal**: A signed-in reader creates, edits, and deletes a page in Markdown or rich text, uploads an image, or pastes an `http` or `https` image address. A conflicting save is refused and the draft remains.

**Independent Test**: Sign in with a prepared account, create a page in a public space, apply formatting in rich text, switch to markdown, switch back, save, and read the page while signed out. On the saved page, upload an image, switch modes, save, and confirm a reader sees it. Paste an `https` image address and confirm the reader loads it from that site.

### Implementation for User Story 2

- [X] T026 [P] [US2] Save a page in one transaction in `src/lib/server/pages/save.ts`, enforcing `Page.title`, `Page.slug`, `Page.body`, and `Page.version` from data-model.md
- [X] T027 [P] [US2] Build the Markdown and TipTap editor in `src/lib/editor/PageEditor.svelte` so one unsaved draft, including an uploaded or pasted image, survives a mode switch
- [X] T028 [US2] Create a page from `src/routes/s/[spaceSlug]/new/+page.server.ts` and `src/routes/s/[spaceSlug]/new/+page.svelte`, and save that page before the screen offers an upload
- [X] T029 [US2] Edit a page and return the newer body when `Page.version` does not match in `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.svelte`
- [X] T030 [US2] Accept one uploaded image on an existing page from `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.server.ts`, storing `Page image.page_id`, `Page image.object_key`, `Page image.content_type`, and `Page image.byte_size` from data-model.md, refusing any other file without changing the page, and returning a Markdown image for `/s/[spaceSlug]/images/[imageId]`
- [X] T031 [US2] Delete a page, its revisions, its `page_image` rows, and the matching S3 objects from `src/routes/s/[spaceSlug]/[pageSlug]/+page.server.ts`
- [X] T032 [US2] Send a signed-out create, edit, delete, or upload post to sign-in and leave the stored page unchanged in `src/routes/s/[spaceSlug]/new/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/edit/+page.server.ts`

**Checkpoint**: Public pages can be written, illustrated, and read. Password screens are not required if the test session is prepared.

---

## Phase 5: User Story 3 - Sign in with email or username and a password (Priority: P1)

**Goal**: A person registers, signs in with email or username, signs out, resets a password, and changes a username.

**Independent Test**: Create an account, sign out, sign in with the username, sign out, sign in with the email, reject a wrong password, and complete a password reset.

### Implementation for User Story 3

- [X] T033 [P] [US3] Validate and look up `User.username`, `User.username_display`, and `User.email` from data-model.md in `src/lib/server/auth/identity.ts`
- [X] T034 [P] [US3] Pause password sign-in from `User security.password_failed_count` and `User security.password_locked_until` in data-model.md in `src/lib/server/auth/lockout.ts`
- [X] T035 [US3] Register and sign in with `flowbite-svelte` controls from `src/routes/sign-up/+page.server.ts` and `src/routes/sign-up/+page.svelte`
- [X] T036 [US3] Sign in with email or username from `src/routes/sign-in/+page.server.ts` and `src/routes/sign-in/+page.svelte`, using one failure message
- [X] T037 [US3] Sign out from `src/routes/account/+page.server.ts`
- [ ] T038 [US3] Request and consume a one-hour reset link from `src/routes/reset-password/+page.server.ts`, `src/routes/reset-password/+page.svelte`, and `src/routes/reset-password/[token]/+page.server.ts`
- [X] T039 [US3] Change `User.username_display` from data-model.md in `src/routes/account/+page.server.ts` and `src/routes/account/+page.svelte` without rewriting older rows

**Checkpoint**: Password accounts work without Discord and without wiki edits.

---

## Phase 6: User Story 7 - See only the spaces you are allowed to read (Priority: P1)

**Goal**: Public spaces stay readable while signed out. Private and group spaces stay hidden, including their uploaded images, search hits, and direct opens, until the viewer is allowed in.

**Independent Test**: Create one public page, one private page invited only to Ada, and one group page for the Keepers group. Open each page, and the private page's image URL, as Ada, as a Keepers member, as a signed-in outsider, and as a signed-out visitor.

### Implementation for User Story 7

- [X] T040 [US7] Filter space lists, page lists, page reads, and `src/routes/s/[spaceSlug]/images/[imageId]/+server.ts` through `src/lib/server/access/can-read.ts`, and answer with `src/lib/server/access/not-found.ts` when `Space.visibility` from data-model.md excludes the viewer
- [ ] T041 [US7] Extend `src/lib/server/db/seed.ts` with a private space, an invite, a group, a membership, a group space, and one uploaded image on the private page
- [X] T042 [US7] Drop access, including image bytes, on the next request after an invite or membership is removed in `src/lib/server/access/can-read.ts`

**Checkpoint**: Hidden titles and hidden images do not appear for a person who cannot read them. Creating those spaces in the UI is User Story 8.

---

## Phase 7: User Story 8 - Create a space or a group and control access (Priority: P1)

**Goal**: A signed-in person creates a space or a group. Only the creator changes invites, members, visibility, or deletes that space or group.

**Independent Test**: Sign in as Ada, create a private space and a group, invite Ben, and confirm Ben can edit pages but cannot invite Cara. Sign in as a third person and confirm they cannot see the private space.

### Implementation for User Story 8

- [X] T043 [US8] Create and delete spaces and groups in `src/lib/server/spaces/manage.ts`, enforcing `Group.name`, `Group.creator_id`, `Space.name`, `Space.slug`, `Space.visibility`, and `Space.creator_id` from data-model.md, and deleting a space's pages, revisions, `page_image` rows, and S3 objects with it
- [X] T044 [P] [US8] Create a public, private, or group space from `src/routes/spaces/new/+page.server.ts` and `src/routes/spaces/new/+page.svelte`, inviting the creator when `Space.visibility` is `private`
- [X] T045 [P] [US8] Create a group and add the creator as `Group member` from `src/routes/groups/new/+page.server.ts` and `src/routes/groups/new/+page.svelte`
- [X] T046 [US8] Invite, select groups, change visibility, and delete a space from `src/routes/s/[spaceSlug]/access/+page.server.ts` and `src/routes/s/[spaceSlug]/access/+page.svelte` using `Space invite.space_id`, `Space invite.user_id`, `Space group.space_id`, and `Space group.group_id` from data-model.md
- [X] T047 [US8] Add members, remove members, and delete a group from `src/routes/groups/[groupId]/+page.server.ts` and `src/routes/groups/[groupId]/+page.svelte` using `Group member.group_id` and `Group member.user_id` from data-model.md
- [X] T048 [US8] Refuse access changes from anyone except the creator, and refuse space or group creation while signed out, in `src/lib/server/spaces/manage.ts`

**Checkpoint**: Private and group spaces can be created and staffed without a site administrator.

---

## Phase 8: User Story 4 - Sign in with Discord (Priority: P2)

**Goal**: Discord creates or resumes a Squirrelbase account. It does not join a group and it does not attach itself to an existing password account because the emails match.

**Independent Test**: From signed out, approve Discord sign-in and confirm a new account. Sign out and sign in with Discord again. Separately, sign in with a password and connect Discord.

### Implementation for User Story 4

- [X] T049 [US4] Enable the Discord provider and explicit linking in `src/lib/server/auth/auth.ts` using `OAuth account.provider_id` and `OAuth account.account_id` from data-model.md
- [ ] T050 [P] [US4] Assign `User.username` and `User.username_display` from the Discord display name, or a unique valid username, in `src/lib/server/auth/discord-username.ts`
- [X] T051 [US4] Start Discord sign-in and show the cancelled message from `src/routes/sign-in/+page.svelte` and `src/routes/sign-in/+page.server.ts`
- [ ] T052 [US4] Connect and disconnect Discord from `src/routes/account/+page.server.ts`, refusing disconnect when the user has no password
- [ ] T053 [US4] Add `User.email` and a password to a Discord-only account from `src/routes/account/+page.server.ts` and `src/routes/account/+page.svelte`

**Checkpoint**: Discord sign-in works beside password accounts and does not change group membership.

---

## Phase 9: User Story 5 - Review and restore an earlier version (Priority: P2)

**Goal**: Each save keeps a revision. A reader can see history. A signed-in reader can restore an older body as a new revision.

**Independent Test**: Save a page twice with different text, open the older version, restore it, and confirm both the restored text and the full history.

### Implementation for User Story 5

- [X] T054 [US5] Insert a `Revision` on each successful save in `src/lib/server/pages/save.ts`, copying `Revision.body`, `Revision.author_username`, and `Revision.version` from data-model.md
- [X] T055 [US5] List revisions newest first from `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts` and `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.svelte`
- [X] T056 [US5] Restore an older body as a new revision from `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts`
- [X] T057 [US5] Allow a signed-out visitor to read public history and refuse restore in `src/routes/s/[spaceSlug]/[pageSlug]/history/+page.server.ts`

**Checkpoint**: History is visible to readers and restore does not erase older rows.

---

## Phase 10: User Story 6 - Find a page and follow a title link (Priority: P3)

**Goal**: Search returns only readable pages. A `[[Title]]` link stays inside the current space, and a missing title can start a new page for a signed-in reader.

**Independent Test**: Create two pages, link one title from the other, search for a word that appears in only one body, and follow a link to a title that does not exist.

### Implementation for User Story 6

- [X] T058 [P] [US6] Query `Page.search_vector` from data-model.md inside the read predicate in `src/lib/server/pages/search.ts`
- [X] T059 [P] [US6] Turn `[[Page title]]` into a same-space link, and allow only `http` and `https` external links, in `src/lib/server/render/markdown.ts`
- [X] T060 [US6] Show title and snippet results, or an empty result, from `src/routes/search/+page.server.ts` and `src/routes/search/+page.svelte`
- [X] T061 [US6] Open the create form for a missing title in a readable space from `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` and `src/routes/s/[spaceSlug]/new/+page.server.ts`

**Checkpoint**: Search and title links cannot reveal a space the viewer cannot read.

---

## Phase 11: User Story 9 - Read in light or dark mode (Priority: P2)

**Goal**: The wiki follows the device until the reader chooses a mode. That choice stays in this browser. The switch shows the current mode with a Lucide icon and no word label. Ordinary text is at least 4.5:1 against its background, and large text is at least 3:1, in both modes.

**Independent Test**: Open the wiki with no saved choice in light, then in dark. Switch, leave, and return in the same browser. Open a second browser with no saved choice and confirm it still follows its device. In light mode the switch is a Lucide sun named `Light mode`. In dark mode it is a Lucide moon named `Dark mode`. Check navigation, forms, page text, and the editor in both modes.

- [X] T066 [P] [US9] Remember a light or dark choice for this browser only in `src/lib/theme.ts`. With no saved choice, follow the device. Do not store the choice on `Account` from data-model.md.
- [X] T067 [US9] Add a `flowbite-svelte` switch in `src/routes/+layout.svelte` and apply the saved or device mode from `src/routes/layout.css`, so navigation and form text meet 4.5:1 for ordinary text and 3:1 for large text in both modes.
- [X] T068 [P] [US9] Meet the same contrast in both modes for page text and the editor in `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` and `src/lib/editor/PageEditor.svelte`.
- [X] T069 [US9] Add `@lucide/svelte` in `package.json`.
- [X] T070 [US9] Show a Lucide sun with the text name `Light mode` while the wiki is light, and a Lucide moon with the text name `Dark mode` while it is dark, with no word label, on the switch in `src/routes/+layout.svelte`. Keep the word label on every other control.

**Checkpoint**: A choice in one browser does not change another browser. The switch shows the current mode and has no word label. Light-mode text is readable at the ratios above.

---

## Phase 12: User Story 10 - See the SquirrelBot look (Priority: P2)

**Goal**: Fonts stay Figtree, Familjen Grotesk, and IBM Plex Mono. Light mode uses a white main background. Dark mode keeps a dark page. The top bar stays dark in both modes. Body text and top-bar text stay at least 4.5:1 against their backgrounds. Pages, navigation items, and the name Squirrelbase stay the wiki's.

**Independent Test**: Open the wiki in light mode and in dark mode. Confirm the top bar is dark in both, the light-mode page is white, and the dark-mode page stays dark. Confirm body text and top-bar text are at least 4.5:1. Confirm the name is Squirrelbase.

### Implementation for User Story 10

- [X] T071 [US10] Add `@fontsource/figtree`, `@fontsource/familjen-grotesk`, and `@fontsource/ibm-plex-mono` in `package.json`.
- [X] T072 [US10] Apply the SquirrelBot light and dark colors, Figtree body, Familjen Grotesk headings, and IBM Plex Mono code from `research.md` in `src/routes/layout.css`. Keep the `dark` class and `squirrelbase-theme`. Do not copy the SquirrelBot logo, sign-in layout, or product name.
- [X] T073 [P] [US10] Use those surfaces for page text and the editor in `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` and `src/lib/editor/PageEditor.svelte`, keeping ordinary text at 4.5:1 or higher and large text at 3:1 or higher.
- [X] T074 [US10] Set the light-mode main background to `#ffffff` and its body text to `#1c1915` in `src/routes/layout.css`. Keep the dark-mode page at `#141821` with body text `#e7e2d6`. Both pairs must be at least 4.5:1.
- [X] T075 [US10] Keep the top bar `#1a2331` in both modes, with text `#e7e2d6` at least 4.5:1, in `src/routes/layout.css` and `src/routes/+layout.svelte`.

**Checkpoint**: Light mode has a white page, dark mode keeps a dark page, and the top bar stays dark in both. The wiki name is still Squirrelbase.

---

## Phase 13: Polish & Cross-Cutting Concerns

**Purpose**: Checks that cut across stories

- [ ] T062 [P] Add the Vitest checks from `quickstart.md` for access, username rules, the password pause, sanitized Markdown, image address allowlisting, and version conflict under `src/lib/server/`
- [ ] T063 [P] Add the Playwright scenarios from `quickstart.md` in `e2e/wiki.spec.ts`, with Discord mocked
- [X] T064 Confirm `{@html}` in `src/routes/s/[spaceSlug]/[pageSlug]/+page.svelte` receives only the sanitized string from `src/lib/server/render/markdown.ts`
- [ ] T065 Run the manual Discord and reset-mail steps in `quickstart.md` and record the result in `specs/001-wiki-app/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Start immediately
- **Foundational (Phase 2)**: Depends on Setup. Blocks every user story
- **User stories (Phase 3+)**: Depend on Foundational. Later stories can use routes from earlier ones and stay testable with seed data
- **Polish (Phase 13)**: Depends on the stories you intend to ship

### User Story Dependencies

- **US1 (P1)**: After Foundational. No account required
- **US2 (P1)**: After US1 read routes. A prepared session is enough
- **US3 (P1)**: After Foundational. No wiki story required
- **US7 (P1)**: After US1 read routes and the image route. Seed data stands in for the access screens
- **US8 (P1)**: After US7, so created spaces use the same read rule
- **US4 (P2)**: After US3 account screens
- **US5 (P2)**: After US2 saves
- **US6 (P3)**: After US1 rendering and US7 access filtering
- **US9 (P2)**: After the site shell in T019. No account is required, and the choice is not a field on `Account`. T070 follows T069
- **US10 (P2)**: After US9. T072 follows T071. T071 follows T069 because both edit `package.json`. T075 follows T074 because both edit `src/routes/layout.css`

### Parallel Opportunities

- T008 can run beside the other setup tasks
- T012, T013, T014, T015, and T016 can run together after the schema migration
- T018 and T019 can run together after the session hook
- T020 and T021 can run together
- T026 and T027 can run together
- T033 and T034 can run together
- T044 and T045 can run together
- T050 can run beside the Discord provider task
- T058 and T059 can run together
- T062 and T063 can run together
- T066 and T068 can run together after T019
- T073 can run beside T072 after the font packages are installed

### Parallel Example: User Story 1

```text
T020 Seed one public space and one page in src/lib/server/db/seed.ts
T021 Render Markdown in src/lib/server/render/markdown.ts
```

### Parallel Example: User Story 2

```text
T026 Save a page in src/lib/server/pages/save.ts
T027 Build the editor in src/lib/editor/PageEditor.svelte
```

### Parallel Example: User Story 3

```text
T033 Validate username and email in src/lib/server/auth/identity.ts
T034 Pause password sign-in in src/lib/server/auth/lockout.ts
```

### Parallel Example: User Story 7

User Story 7 tasks share `can-read.ts` and `seed.ts`. Run T040, then T041, then T042.

### Parallel Example: User Story 8

```text
T044 Create a space from src/routes/spaces/new/
T045 Create a group from src/routes/groups/new/
```

### Parallel Example: User Story 4

```text
T049 Enable Discord in src/lib/server/auth/auth.ts
T050 Assign a username in src/lib/server/auth/discord-username.ts
```

### Parallel Example: User Story 5

User Story 5 tasks share `save.ts` and the history route. Run T054, then T055, T056, and T057.

### Parallel Example: User Story 6

```text
T058 Query search in src/lib/server/pages/search.ts
T059 Resolve title links in src/lib/server/render/markdown.ts
```

### Parallel Example: User Story 9

```text
T066 Remember the mode for this browser in src/lib/theme.ts
T068 Set page and editor contrast in the page view and PageEditor.svelte
```

T067 follows T066 because both the switch and the shell colors live in `src/routes/+layout.svelte`.

T070 follows T069. T069 and T071 both edit `package.json`, so they do not run together.

### Parallel Example: User Story 10

```text
T074 Set the white light-mode page and the dark page in src/routes/layout.css
T075 Keep the dark top bar in src/routes/layout.css and src/routes/+layout.svelte
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete User Story 1
3. Stop and read a seeded public page while signed out

### Incremental Delivery

1. Setup and foundational work
2. US1 reading
3. US2 writing and images, then US3 password accounts
4. US7 hidden spaces and hidden images, then US8 access screens
5. US4 Discord, US5 history, US9 light and dark mode, US10 SquirrelBot look, US6 search and title links
6. Polish checks from `quickstart.md`

### Parallel Team Strategy

After Phase 2:

- One person can take US1, then US2
- Another can take US3, then US4
- US7 waits until the read routes exist

## Notes

- `[P]` tasks use different files and do not depend on each other
- Story labels map a task to one user story
- Each story can be checked at its checkpoint
- Local database and local object-storage setup stay in `.specify/memory/local-testing.md`
