# Research: Squirrelbase wiki

## Decision: One SvelteKit app

**Decision**: Build Squirrelbase as one SvelteKit 3 application on Svelte 5. The UI and the server live in the same project. PostgreSQL is reached only from server modules. `sv create` installed `@sveltejs/kit` ^3.2.0, and SquirrelBot uses SvelteKit 3 as well. This replaces the earlier plan to stay on SvelteKit 2.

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

**Decision**: The saved page body is Markdown. The rich text mode is TipTap with `@tiptap/markdown`, limited to paragraphs, headings, bold, italic, bullet lists, numbered lists, links, code blocks, and images. Switching modes parses or serializes that same Markdown string in the browser and does not save. In-space links use `[[Page title]]`. A normal Markdown link may point at an `http` or `https` URL. Any other link scheme is dropped at render time. The reader view turns Markdown into HTML with raw HTML disabled, then passes it through an allowlist sanitizer. The Svelte page may use `{@html}` only for that sanitized string. An uploaded image is a Markdown image whose address is this app's image route. A pasted image is a Markdown image whose address is `http` or `https`. Any other image address is rendered as text.

**Rationale**: Both modes must edit one body, and the reader must see formatting without running the author's text. Flowbite's text editor only reads and writes HTML and does not depend on `@tiptap/markdown`, so the constitution assigns the page editor to TipTap. `mdsvex` compiles project files. It does not edit a page stored in PostgreSQL.

**Alternatives considered**: `@flowbite-svelte-plugins/texteditor`. Rejected because its published API is HTML, not Markdown. Store ProseMirror JSON. Rejected because search, history, and the Markdown mode would all need a second conversion. `mdsvex`. Rejected because it is a compile-time preprocessor, not the page editor.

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

**Decision**: Deploy with the Node adapter. The process needs a long-lived connection to PostgreSQL, an S3 client, and private SMTP and Discord secrets. No wiki route is prerendered.

**Rationale**: Private pages cannot be static files. The spec does not name a host. A Node server is the portable default and matches `adapter-node`.

**Alternatives considered**: A static or edge adapter. Rejected for private data, the Postgres driver, and image uploads. Choosing a specific host is left open.

## Decision: Flowbite Svelte and Tailwind CSS 4

**Decision**: Buttons, inputs, navigation, and dialogs come from `flowbite-svelte`. Styling uses Tailwind CSS 4, configured in CSS with `@import "tailwindcss"` and the Vite plugin `@tailwindcss/vite`. There is no `tailwind.config.js`. A control Flowbite Svelte does not provide is styled with Tailwind utilities.

**Rationale**: Constitution 2.1.1 requires Flowbite Svelte and Tailwind for ordinary controls. Tailwind CSS 4 is what current `flowbite-svelte` declares as a peer.

**Alternatives considered**: A second component library for buttons and inputs. Rejected by the constitution. The Flowbite text-editor plugin. Rejected in the editor decision above. `@lucide/svelte` is allowed for icons by constitution 2.2.0 and is recorded below.

## Decision: SquirrelBot colors, fonts, and surfaces

**Decision**: `src/routes/layout.css` uses Figtree for body text, Familjen Grotesk for headings, and IBM Plex Mono for code. Light mode uses a white main background. Dark mode keeps a dark page. The top bar stays dark in both modes. Pages, navigation items, and the name Squirrelbase stay the wiki's. The wiki does not copy SquirrelBot's logo, sign-in layout, product name, `data-theme` attribute, or `squirrelbot-theme` storage key.

The mode switch stays the wiki's existing rule. `src/lib/theme.ts` stores `squirrelbase-theme` as `light` or `dark` in this browser. With no saved value, the page follows the device. The `dark` class on the document element selects the dark palette. Light mode is the page without that class.

Font files, same packages and weights SquirrelBot loads:

- `@fontsource/figtree` at 400, 500, and 600
- `@fontsource/familjen-grotesk` at 500 and 600
- `@fontsource/ibm-plex-mono` at 400

Light surfaces, used when `dark` is absent:

| Token | Value | Role |
| --- | --- | --- |
| night | `#ffffff` | Page background |
| canopy | `#ffffff` | Raised surface |
| panel | `#ffffff` | Panel |
| line | `#c9c0b0` | Border |
| lichen | `#1c1915` | Body text |
| mist | `#4a453c` | Muted text |
| copper | `#8a4e12` | Accent |
| nav | `#1a2331` | Top bar, same in both modes |
| nav text | `#e7e2d6` | Text on the top bar |

Dark surfaces, used under `.dark`:

| Token | Value | Role |
| --- | --- | --- |
| night | `#141821` | Page background |
| canopy | `#1b2130` | Raised surface |
| panel | `#232a3c` | Panel |
| line | `#343c52` | Border |
| lichen | `#e7e2d6` | Body text |
| mist | `#c5cbd8` | Muted text |
| copper | `#d08a4a` | Accent |
| nav | `#1a2331` | Navigation bar |

Flowbite's primary scale uses SquirrelBot's copper ramp: `#fbf6f0`, `#f6eadc`, `#ecd3b6`, `#e0b488`, `#d08a4a`, `#b86f32`, `#96561f`, `#7a4518`, `#5e3414`, `#3f230e` from 50 through 900.

Checked contrast: light body text `#1c1915` on white is 17.51:1. Dark body text `#e7e2d6` on `#141821` is 13.74:1. Top-bar text `#e7e2d6` on `#1a2331` is 12.23:1. Each pair clears 4.5:1. FR-044 still applies to navigation, forms, page text, and the editor.

**Rationale**: Light mode keeps a white page so body text stays readable. Dark mode keeps its dark page. The top bar stays dark in both modes, with light text, so the bar does not flip with the page. Fonts stay the ones already chosen. Keeping `.dark` and `squirrelbase-theme` preserves the mode rules already specified.

**Alternatives considered**: Keep SquirrelBot's cream page and light top bar. Rejected because light mode was hard to read and the top bar must stay dark. Make both modes white. Rejected because dark mode keeps a dark page. Import SquirrelBot's stylesheet. Rejected because that couples two apps and brings its logo and sign-in layout.

## Decision: Lucide on the light and dark switch only

**Decision**: The light and dark switch is a Flowbite button with no visible word label. In light mode it shows `Sun` from `@lucide/svelte/icons/sun` and its text name is `Light mode`. In dark mode it shows `Moon` from `@lucide/svelte/icons/moon` and its text name is `Dark mode`. The icon is decorative for assistive technology. Every other control keeps its word label. No other Lucide icon is added.

Do not copy SquirrelBot's accessible name. That control says "Use Light Mode" or "Use Dark Mode", which names the action. This wiki's text name names the current mode.

Constitution 2.2.0 allows `@lucide/svelte` for icons. Vite must not externalize that package during server rendering, because each icon file is a Svelte component. The setting lives in `vite.config.ts` as `ssr.noExternal`.

**Rationale**: Clarification limited icons to this one control and chose the icon that shows the current mode. `@lucide/svelte` is the package SquirrelBot uses for these two icons.

**Alternatives considered**: Icon on every symbol. Rejected. The switch only, with a moon in light mode meaning "switch to dark". Rejected. A custom SVG. Rejected because the spec names Lucide.

## Decision: Uploaded images in S3, pasted images in the browser

**Decision**: An upload is accepted only from a signed-in reader of an existing page, and only when the bytes are PNG, JPEG, GIF, or WebP and the file is at most 5 MB. The server writes the bytes to the S3 bucket with `@aws-sdk/client-s3` and stores a `page_image` row whose key is a random id. The Markdown body references `/s/[spaceSlug]/images/[imageId]`. That route checks the same read rule as the page, then streams the bytes. A person who fails the check gets `error(404, 'Not found')`. A pasted image address is stored as Markdown and is not fetched by the server. The sanitizer allows an image address only when it is that app route or an `http` or `https` URL. Deleting a page deletes its `page_image` rows and the matching S3 objects.

Private environment variables:

- `S3_BUCKET`
- `S3_REGION`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_ENDPOINT` when the bucket is not AWS, including local Garage

`S3_SECRET_ACCESS_KEY` is the bucket secret. It is read from the environment through `$app/env/private`. It is not committed and not logged.

Local testing runs PostgreSQL and Garage as Podman containers. `S3_ENDPOINT` points at Garage. Production is not required to use Podman or Garage.

**Rationale**: The spec requires an upload the wiki can hide, and a pasted address the reader's browser loads from the other site. A public S3 URL in the Markdown would let anyone with that URL read a private page's image. Streaming after the access check avoids that. Garage is S3-compatible, so the same client serves local testing and production.

**Alternatives considered**: Store image bytes in PostgreSQL. Rejected because the constitution requires an S3 bucket. Put the S3 URL in the page. Rejected because that URL would outlive the access check. Use `@flowbite-svelte-plugins/texteditor` for images. Rejected because it does not edit Markdown.
