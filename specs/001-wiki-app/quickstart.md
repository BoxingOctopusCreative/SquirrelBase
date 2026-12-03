# Quickstart: Squirrelbase wiki

Validation guide for the wiki in [spec.md](spec.md). Behavior details are in [contracts/routes.md](contracts/routes.md) and [contracts/access.md](contracts/access.md). Fields are in [data-model.md](data-model.md).

This guide does not include application source. Implementation is the tasks phase.

## Prerequisites

- Node.js current LTS
- npm
- PostgreSQL 16 or newer, in a container managed by Podman
- Garage, in a container managed by Podman, for upload checks. It stands in for the S3 bucket. Production is not required to use Podman or Garage
- A Discord application, only for the manual Discord check. Browser tests mock that callback

Private environment variables:

- `DATABASE_URL`
- `BETTER_AUTH_SECRET`
- `ORIGIN` (local default `http://localhost:5173`)
- `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` for a real Discord check
- SMTP host, port, user, password, and from-address for a real reset mail. When SMTP is unset, the server logs the reset link
- `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_ENDPOINT` for uploads. `S3_ENDPOINT` points at the local Garage container. `S3_SECRET_ACCESS_KEY` is not committed and not logged

The Discord redirect URI is `{ORIGIN}/api/auth/callback/discord`.

## Setup

From the repository root, after the app exists:

```sh
npm install
npm run db:migrate
npm run dev
```

Open `http://localhost:5173`.

Checks:

```sh
npm run check
npm run test
npm run test:e2e
```

`npm run check` is `sv check`. `npm run test` is Vitest. `npm run test:e2e` is Playwright. The e2e suite creates its own database rows and does not call Discord.

## Scenarios

Run these against `npm run dev`, or let Playwright run the same steps.

### Read a public page

1. Sign in. Create a public space and a page with a heading, bold text, a list, a link, and a code block.
2. Upload a PNG on that page. Expect the image to appear.
3. Paste an `https://` image address and save. Expect the reader to load it from that site.
4. Paste a `javascript:` address and expect it to appear as text.
5. Sign out.
6. Open the space from `/`.
7. Expect the formatted page, including the uploaded image, within 3 seconds of choosing it.
8. Expect text that looks like a script to appear as text.

### Edit in both modes

1. Sign in.
2. Create a page in a public space from rich text, using a heading, bold, italic, a list, a link, and a code block.
3. Switch to Markdown and back before saving.
4. Expect the draft to remain.
5. Save, sign out, and expect the reader to see that formatting.
6. Repeat a save that started in Markdown.
7. Create a second page with the same title in that space and expect a refusal.
8. Create a page with that title in another space and expect success.

### Two authors

1. Open the same page as two signed-in users.
2. Save as the first user.
3. Save as the second user.
4. Expect the second save to be refused, the first user's text to remain, and the second user's draft to remain.

### Password account

1. Register with a new username, email, and a password of at least 12 characters. Expect to be signed in.
2. Sign out. Sign in with the username. Sign out. Sign in with the email.
3. Try a wrong password and an unknown username. Expect to stay signed out, with the message `Email, username, or password is incorrect.` both times.
4. Enter the wrong password five times for one account. Expect the next attempt, even with the right password, to fail until 15 minutes pass.
5. Request a reset for an unknown email and for the real email. Expect the same confirmation. Use the logged link within 1 hour and expect the new password to work and the old one to fail.

### Discord

Manual, with Discord credentials:

1. From signed out, approve Discord. Expect a new account and a signed-in session.
2. Sign out and approve Discord again. Expect the same account.
3. Sign in with a password account and connect Discord. Expect both methods to open that account.
4. With a different Discord user whose email matches a password account, sign in while signed out. Expect a new account, and expect the password account to be unchanged.
5. Cancel the Discord prompt. Expect to stay signed out, with `Sign-in was cancelled.`
6. On a Discord-only account, disconnect Discord and expect the connection to remain. Add an email and password, then expect both sign-in methods to work.

### History

1. Save a page twice with different text.
2. Open history while signed out on a public page. Expect both bodies, usernames, and times, newest first, and no restore control.
3. Sign in and restore the older body. Expect the page to show it, and expect the previous current body to remain in history.
4. Change the username. Expect new saves to use the new username and older revisions to keep the old one.

### Search and title links

1. Put the same word on a public page and a private page.
2. Search while signed out. Expect only the public page, with a title and a snippet.
3. Follow `[[Existing title]]` inside a space you can read. Expect that page.
4. Follow `[[Missing title]]` while signed in. Expect a create form for that title.

### Private and group spaces

1. As Ada, create a private space and upload an image on one of its pages. As Ben, open the page URL, the image URL, and search for its title. Expect `Not found` or an empty result, with no title and no image bytes.
2. Ada invites Ben. Ben can edit. Ben cannot invite Cara.
3. Create group Keepers, add a member, and select it on a group space. The member can edit. A signed-in non-member gets `Not found`.
4. Select a second group. A person in only that second group can read the space.
5. Remove the invite or the last membership. The next open hides the space.
6. Sign in with Discord as someone who is not on the Keepers list. Expect `Not found` until their Squirrelbase account is added.
7. Change a public space to private. The next signed-out open is `Not found`, and the creator can still read.
8. Delete the only selected group. Former members lose access. The creator can select another group.
9. Delete the space. Its pages are gone from lists, search, and direct open.

### Light and dark mode

1. With no saved choice, set the device to light and open the wiki. Expect light mode, a Lucide sun, no word on that switch, and the text name `Light mode`.
2. Set the device to dark and open a browser with no saved choice. Expect dark mode, a Lucide moon, and the text name `Dark mode`.
3. Switch once, leave, and return in the same browser. Expect the newer choice, including after the device setting changes.
4. Open another browser with no saved choice. Expect that browser to follow its device.
5. Sign out and sign in. Expect the same browser to keep its choice.

### Page and top bar

1. In light mode, expect a white main background, body text at 4.5:1 or higher against it, Figtree body text, and Familjen Grotesk headings. Expect the name Squirrelbase and this wiki's navigation.
2. In dark mode, expect a dark page and body text at 4.5:1 or higher against it.
3. In both modes, expect the same dark top bar and text on that bar at 4.5:1 or higher.
4. Expect code to use IBM Plex Mono in both modes.
5. Expect ordinary text at 4.5:1 or higher, and large text at 3:1 or higher, on navigation, forms, page text, and the editor.
6. Expect no SquirrelBot logo and no SquirrelBot sign-in layout.

## Unit checks

Vitest covers the access predicate, username rules, the 5-failure pause, Markdown sanitize output, image address allowlisting, and the version conflict. Those tests do not replace the browser scenarios above.
