# Research: Squirrelbase wiki

## Decision: One SvelteKit app

**Decision**: Build Squirrelbase as one SvelteKit application. Svelte 5 and the current SvelteKit release come from `sv create`. The UI and the server live in the same project. PostgreSQL is reached only from server modules.

**Rationale**: The request asks for a full-stack SvelteKit application. SvelteKit already splits server code (`+page.server.ts`, `src/lib/server`, `hooks.server.ts`) from the browser. A second backend service would duplicate auth, sessions, and access checks.

**Alternatives considered**: A separate API plus a SvelteKit frontend. Rejected because every page read would pay an extra hop and the access rules would have to be enforced twice. Prerendering or a static adapter. Rejected because private and group pages must be decided per request, and `handle` does not run for prerendered pages.

## Decision: Drizzle ORM and PostgreSQL

**Decision**: Use the official `sv add drizzle` path with the PostgreSQL driver `postgres.js`. Schema and migrations live in the Drizzle setup that command creates. All queries go through Drizzle so values stay parameters.

**Rationale**: `sv add drizzle` is the database addon in the current Svelte CLI, and it supports PostgreSQL. The spec names PostgreSQL. Parameterized queries are required for page titles, search text, and usernames that come from people.

**Alternatives considered**: Prisma. Rejected because the Svelte CLI addon is Drizzle, and Drizzle stays close to SQL for the visibility filter and full-text search. Raw `pg` queries in route files. Rejected because the schema, migrations, and parameter binding would be scattered.

## Decision: Better Auth for sign-in

**Decision**: Use Better Auth, added with `sv add better-auth`, backed by the same Drizzle database. Enable email and password, the username plugin, and the Discord social provider. Configure it as follows:

- Password length minimum is 12. Reject a password that is only spaces before it reaches the hasher.
- Session lifetime is 30 days. The cookie is HTTP-only. It is `Secure` in production.
- Password reset tokens expire after 1 hour.
- `account.accountLinking.disableImplicitLinking` is true. A Discord sign-in whose email matches an existing account creates a separate account. Linking Discord to the signed-in account uses the explicit link action.
- `allowDifferentEmails` is true so a Discord profile with no email, or a different email, can be linked while the person is already signed in.
- Discord is not a trusted provider for automatic linking.
- Do not write a custom password hash or a custom OAuth state store. Better Auth owns hashing, session rows, and the Discord callback.

**Rationale**: The SvelteKit auth guide points at Better Auth through the Svelte CLI. The spec forbids a custom sign-in implementation. Better Auth already supports email and password, usernames, Discord, password reset, and explicit account linking. `disableImplicitLinking` matches the rule that the same email must not merge a password account and a Discord sign-in.

**Alternatives considered**: A hand-rolled session library. Rejected because the project rule is to use an authentication framework. Auth.js. Rejected because the current Svelte CLI addon is Better Auth, which also covers username sign-in and Discord. Treating Discord servers or roles as groups. Rejected by the spec.

## Decision: Username and lockout live beside Better Auth

**Decision**: The username people see is stored with the letters they typed. A unique index on the lowercased username enforces case-insensitive uniqueness. Sign-in looks up email or username without regard to case. The character rule is 3 to 32 characters, starting with a letter, then letters, numbers, and hyphens.

Password failures for an existing account are counted on a `user_security` row: 5 wrong passwords, then a pause until 15 minutes after the fifth failure. A correct password during the pause still fails. Discord sign-in does not read or change that counter. An unknown email or username gets the same failure message and does not create a row.

**Rationale**: The spec requires the typed username on revisions, case-insensitive uniqueness, and a per-account pause. Better Auth's own rate limit is not that per-account rule. Keeping the counter in our table avoids overloading the generated auth schema.

**Alternatives considered**: Relying only on Better Auth rate limits. Rejected because those limits are not "five failures on this account, then 15 minutes," and they must not pause Discord sign-in.

## Decision: Discord-only accounts and display names

**Decision**: A first Discord sign-in creates a user even when Discord sends no email. Password sign-in stays unavailable until that person adds an email and a password. The Discord display name becomes the username when it passes the username rules and is free. Otherwise the account gets a generated username that starts with a letter and is unique. The person can change it later.

**Rationale**: The spec requires both the missing-email case and the colliding-name case. Better Auth documents that Discord can return a null email.

**Alternatives considered**: Blocking Discord sign-in until an email exists. Rejected because the spec says the account still exists.

## Decision: Mail for password reset

**Decision**: Password reset mail is sent from the server using SMTP settings in private environment variables. The message body is the reset link. In local development, when SMTP is unset, the server logs the link and still shows the same confirmation page. Unknown addresses and Discord-only accounts get that same page and no mail that would reveal whether the account exists.

**Rationale**: The spec requires a one-hour reset link and the same confirmation for unknown emails. Delivery depends on an email provider, which the spec already assumes.

**Alternatives considered**: Showing the reset link in the browser. Rejected because that puts a secret on the screen and would differ for known and unknown emails.

## Decision: Canonical markdown, TipTap for rich text

**Decision**: The saved page body is Markdown. The rich text mode is a TipTap editor limited to paragraphs, headings, bold, italic, bullet lists, numbered lists, links, and code blocks. Switching modes parses or serializes that same Markdown string in the browser and does not save. The reader view turns Markdown into HTML with raw HTML disabled, then passes it through an allowlist sanitizer. The Svelte page may use `{@html}` only for that sanitized string. Images, uploads, tables, and embedded HTML are not part of the schema.

In-space links use `[[Page title]]`. A normal Markdown link may point at an `http` or `https` URL. Any other link scheme is dropped at render time.

**Rationale**: Both modes must edit one body, and the reader must see formatting without running the author's text. TipTap can load and emit Markdown. `mdsvex` compiles project files. It does not edit a page stored in PostgreSQL. An allowlist plus disabled raw HTML matches the Svelte warning on `{@html}`.

**Alternatives considered**: Store ProseMirror JSON. Rejected because search, history, and the Markdown mode would all need a second conversion. Milkdown. Rejected in favor of TipTap, which already has a Markdown bridge and a small mark set that matches the spec. `mdsvex`. Rejected because it is a compile-time preprocessor, not the page editor.

## Decision: Access checks return 404

**Decision**: Every list, search, history, and page read asks PostgreSQL for rows the current user may see. A hidden page, a hidden space, and a missing page all respond with `error(404, 'Not found')` and the same error page. The response body does not include the hidden title. Creators manage access on a separate route that checks `creator_id` and does not require them to currently be a reader.

**Rationale**: The spec says a person who cannot read a space gets the same result as a missing page, on the next request. Filtering after a query would still load private titles into the server. SvelteKit's `error(404)` is the standard not-found path.

**Alternatives considered**: HTTP 403 with "you cannot view this." Rejected because it confirms the page exists.

## Decision: Full-text search inside the access query

**Decision**: A generated `tsvector` on title and body, using the `simple` text search configuration, supports search. The visibility predicate is part of the same statement. Snippets come from `ts_headline`. There is no separate search service.

**Rationale**: The spec asks for word match and a short snippet, limited to spaces the searcher can read. PostgreSQL can do that without another system. `simple` matches words as written, which is the behavior the spec describes.

**Alternatives considered**: Load every visible page and filter in JavaScript. Rejected because it cannot stay correct and fast as the wiki grows. A hosted search product. Rejected because it would need the same access rules and the spec does not ask for it.

## Decision: Optimistic page version

**Decision**: Each page has an integer `version`. A save sends the version the editor loaded. The update matches that version, increments it, and inserts a revision in the same transaction. Zero updated rows means someone else saved. The action returns the newer saved body and keeps the author's draft in the form.

**Rationale**: The spec requires the later save to fail without destroying the draft or the newer text.

**Alternatives considered**: Last write wins. Rejected by the spec. Live collaborative editing. Rejected by the spec.

## Decision: Stable server mutations

**Decision**: Mutations use SvelteKit form actions. Reads use `load` in `+page.server.ts`. Remote functions are not used for this version.

**Rationale**: Form actions are the stable server mutation path. The SvelteKit docs describe remote functions as experimental and still able to change. Auth for this wiki has to sit on a stable boundary.

**Alternatives considered**: Remote functions. Deferred until they are stable. Client-side `fetch` to ad hoc endpoints. Rejected because form actions already cover sign-in, edits, and access changes, and they work without JavaScript.

## Decision: Node server

**Decision**: Deploy with the Node adapter. The process needs a long-lived connection to PostgreSQL and private SMTP and Discord secrets. No wiki route is prerendered.

**Rationale**: Private pages cannot be static files. The spec does not name a host. A Node server is the portable default and matches `adapter-node`.

**Alternatives considered**: A static or edge adapter. Rejected for private data and for the Postgres driver. Choosing a specific host is left open.
