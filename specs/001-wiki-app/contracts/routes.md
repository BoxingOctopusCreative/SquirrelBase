# Route contract

SvelteKit pages and form actions. Paths are the browser URLs. Mutations are form posts to the page that owns the action. Better Auth mounts its handler at `/api/auth/*`. The app does not add a second public API.

Unauthorized page reads follow [access.md](access.md) and return 404. A signed-out person who posts a page change is sent to sign-in, and the stored page is unchanged.

## Reading

| Method and path | Who | Result |
| --- | --- | --- |
| `GET /` | Anyone | Spaces this visitor can read. Empty state when none exist, plus a sign-in link when signed out |
| `GET /s/[spaceSlug]` | A reader of that space | Pages ordered by latest update. Empty state when the space has no pages. Signed-in readers see a way to create a page |
| `GET /s/[spaceSlug]/[pageSlug]` | A reader of that space | Rendered page. Formatting is paragraphs, headings, bold, italic, lists, links, code, and images. Script-like text is visible as text |
| `GET /s/[spaceSlug]/images/[imageId]` | A reader of the page that owns the image | The image bytes. Anyone else gets `Not found` and no bytes |
| `GET /s/[spaceSlug]/[pageSlug]/history` | A reader of that space | Revisions, newest first, with author username and time |
| `GET /search?q=` | Anyone | Title and snippet for matches in readable spaces. No match shows an empty result, not the full list |

A signed-out visitor can open history on a public page and cannot restore it.

## Writing

| Action | Who | Result |
| --- | --- | --- |
| `POST /s/[spaceSlug]/new` | Signed-in reader | Creates a page. Duplicate title inside the space, ignoring case, is refused. Title length 1 to 200. Body length at most 200,000 |
| `POST /s/[spaceSlug]/[pageSlug]/edit` | Signed-in reader | Saves when `version` matches. Inserts a revision. Mismatched `version` returns the newer body and does not save |
| `POST` restore on a history entry | Signed-in reader | New revision with the older body. Older rows remain |
| `POST` delete on a page | Signed-in reader | Page and revisions are gone. Later reads are the missing-page result |

The edit form has Markdown and rich text modes. Switching modes keeps the unsaved draft in the page. It does not post.

`POST` upload on an existing page accepts one image from a signed-in reader of that page. PNG, JPEG, GIF, and WebP files up to 5 MB are stored and the action returns a Markdown image for `/s/[spaceSlug]/images/[imageId]`. Any other file is refused and the page stays unchanged. The new-page screen saves the page before it offers an upload. A pasted image address is part of the body, not an upload. Only `http` and `https` addresses are rendered as images.

`[[Title]]` on a missing page in a readable space links to the create form with that title filled in. A signed-out visitor on a public space sees that the page is missing and is asked to sign in before creating it.

## Spaces and groups

| Action | Who | Result |
| --- | --- | --- |
| `GET /spaces/new`, `POST` create | Signed-in | Creates a public, private, or group space. The creator of a private space is invited |
| `GET /s/[spaceSlug]/access`, `POST` invite, uninvite, select group, clear group, set visibility, delete space | Space creator | Access changes apply on the next read. Delete is permanent |
| `GET /groups/new`, `POST` create | Signed-in | Creates a group and adds the creator as a member. Name unique, ignoring case |
| `GET /groups/[groupId]`, `POST` add member, remove member, delete group | Group creator | Delete removes the group from every space that selected it |

A signed-out `POST` to create a space or group creates nothing and asks them to sign in. A non-creator `POST` to an access or member action leaves the data unchanged.

## Account

| Path or action | Result |
| --- | --- |
| `GET /sign-up`, `POST` register | Username, email, and password. Success signs the person in. Duplicate username or email, ignoring case, is refused. Password shorter than 12 characters, or only spaces, is refused |
| `GET /sign-in`, `POST` password | Identifier is email or username, plus password. Failure message is always `Email, username, or password is incorrect.` The person stays signed out. Five wrong passwords for one account pause password sign-in for 15 minutes |
| `POST` sign out | Session ends |
| `GET /sign-in/discord` | Starts Discord sign-in |
| Discord callback success, new Discord id | Creates a user and signs them in |
| Discord callback success, known Discord id | Signs in to the same user |
| Discord callback cancelled or denied | Stays signed out. Message: `Sign-in was cancelled.` |
| Discord callback, email matches a password user, signed out | Creates a separate user. The password user is unchanged |
| `POST /account/discord` while signed in | Connects Discord to this user |
| `POST` disconnect Discord | Allowed only when the user has a password. A Discord-only user keeps the connection |
| `POST /account/password` on a Discord-only user | Adds email and password. Later sign-in accepts either method |
| `POST /account/username` | Changes `username_display` under the username rules. Older revisions keep the previous username |
| `POST /reset-password` request | Same confirmation for a known email, an unknown email, and a Discord-only user |
| `POST /reset-password/[token]` | Sets a new password when the token is under 1 hour old. The old password stops working. An older token does not change the password |

## Better Auth handler

| Path | Use |
| --- | --- |
| `POST /api/auth/*` | Better Auth session, password, and Discord endpoints. The pages above call this handler. They are not a second API for wiki pages |
| `GET /api/auth/callback/discord` | Discord redirect URI. The Discord application must allow `{ORIGIN}/api/auth/callback/discord` |

`ORIGIN` is the public site origin. Local development uses the Vite origin, `http://localhost:5173`, unless the dev server is started on another port.

## Appearance

Every page uses the colors and fonts in [research.md](../research.md). The product name on those pages is Squirrelbase. Navigation items stay the wiki's. The top bar is dark in both modes.

| What the reader sees | Light mode | Dark mode |
| --- | --- | --- |
| Main background | White `#ffffff` | Dark `#141821` |
| Body text on that background | `#1c1915`, at least 4.5:1 | `#e7e2d6`, at least 4.5:1 |
| Top bar | Dark `#1a2331` | Dark `#1a2331` |
| Text on the top bar | `#e7e2d6`, at least 4.5:1 | `#e7e2d6`, at least 4.5:1 |
| Body font | Figtree | Figtree |
| Heading font | Familjen Grotesk | Familjen Grotesk |
| Code font | IBM Plex Mono | IBM Plex Mono |
| Light and dark switch | Lucide sun, text name `Light mode`, no word label | Lucide moon, text name `Dark mode`, no word label |

Any other control keeps its word label. The choice is not sent to the server and does not change after sign-in or sign-out. Another browser with no saved choice follows its own device.
