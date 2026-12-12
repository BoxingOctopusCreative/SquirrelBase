# Research: User profiles

## Decision: Profile fields live beside the account, not on it

**Decision**: Add a `user_profile` row keyed by the existing user id. It holds display name, timezone, date format, location, and picture metadata. Username, email, and password stay on the Better Auth user and account rows. The Better Auth `user.image` column stays empty. Picture bytes are not stored in PostgreSQL.

**Rationale**: The spec says the picture is not part of the account record, and the username rules stay as they are. A separate row can be missing for older accounts. A missing row means "no saved name, UTC, day month year, no location, no picture."

**Alternatives considered**: Store the new fields on `user`. Rejected because that edits the generated auth table and puts the object key on the account. Store only a URL in `user.image`. Rejected because that couples the account row to storage and the spec forbids keeping the picture on the account.

## Decision: Reuse the page-image upload path

**Decision**: `sniffImage` accepts or refuses the file. `putObject` writes the bytes under a new unguessable key prefixed with `profiles/`. Replacing a picture writes the new object, saves the new key, then deletes the previous object. Removing a picture deletes the object and clears the key. A failed upload leaves the previous picture in place.

**Rationale**: Page images already enforce PNG, JPEG, GIF, and WebP up to 5 MB, and they already use the S3 client. A prefix keeps profile objects distinct from page objects. The secret and endpoint stay the ones `s3.ts` already reads.

**Alternatives considered**: A second S3 client or a public bucket URL. Rejected because the picture must be withheld from anyone who cannot open the profile, and a second client would duplicate the secret handling.

## Decision: Two pages, one picture route

**Decision**: The signed-in owner edits profile fields on `/account`, next to the existing username form. Any signed-in person reads a profile at `/u/[username]`, matched ignoring case. The owner sees their email and a link to edit. Anyone else sees no email. `GET /u/[username]/picture` returns the bytes only when the viewer is signed in and the account has a picture. Every other case is the same `Not found` response used for a missing page, with no body bytes.

**Rationale**: `/account` is already the signed-in person's own page. A username URL is how someone else opens a profile. A separate picture route lets the menu use an image address. Sending signed-out visitors to sign-in would reveal that an account exists, so they get the same not-found result as a missing username.

**Alternatives considered**: Edit and view on one route only. Rejected because the account page already owns username and sign-out, and other people should not post to it.

## Decision: Dates use the viewer's saved profile

**Decision**: One server helper formats a timestamp with the viewer's timezone and date format. The three stored values are `dmy`, `mdy`, and `ymd`. Examples for 12 December 2026 are `12 Dec 2026`, `Dec 12, 2026`, and `2026-12-12`. A missing profile uses `UTC` and `dmy`. The home "Updated" line and the history time both use this helper. The helper does not change the stored timestamp.

**Rationale**: The spec says dates the wiki shows follow the person looking at them. Those are the two places a time is, or by the existing history contract should be, visible. Formatting on the server keeps one rule. The browser's local zone is not the source once a profile exists.

**Alternatives considered**: Format in the browser from `Intl` and the device zone. Rejected because a saved timezone would then be ignored.

## Decision: Timezone names come from the runtime list

**Decision**: The form offers `Intl.supportedValuesOf('timeZone')`, which includes `UTC`. A saved value must be in that list. Anything else is refused and the previous value stays.

**Rationale**: The spec asks for a named timezone such as `America/New_York`. The runtime list is that set, without shipping a second timezone database.

**Alternatives considered**: A short hand-picked list. Rejected because it would reject real zones the spec allows. A free-text field. Rejected because an unknown zone cannot format dates.

## Decision: Email changes use the existing lower-case unique index

**Decision**: The profile action updates `user.email` after trimming it. Uniqueness ignoring case is the existing `user_email_lower` index. A conflict leaves the previous email and tells the person the address is already in use. The address is not written to a second column.

**Rationale**: Email already belongs to the account. The index from the first migration already enforces the spec's case rule.

**Alternatives considered**: A Better Auth email-change flow that sends a confirmation link. Rejected because the spec does not ask for a second confirmation step.

## Decision: Profile membership lists are filtered per viewer

**Decision**: The owner's list includes every group they belong to or created, every space they created, every private space they are invited to, and every group space they can read through a selected group. A public space is included only when they created it. Another viewer sees a space only when `readableWhere` allows that viewer to read it, and sees a group only when that viewer is a member or the creator. Created rows are marked.

**Rationale**: The spec's privacy story is about not revealing a private space. Groups have no visibility flag. Treating "can see this group" as membership or creator keeps a stranger from learning every group name on a profile. The group page itself still follows its current rule. This feature does not change that page.

**Alternatives considered**: Show every group to every signed-in viewer, because the group page currently loads for any signed-in person who knows the id. Rejected because the profile would then publish group names the viewer was not in.

## Decision: The menu control is the picture or the name

**Decision**: The layout load returns the display name and whether a picture exists. When a picture exists, the Flowbite menu button shows only that image and its accessible name is the person's name. When it does not, the button shows the name and no generic person icon. A signed-out visitor's button says Account. Light mode and dark mode stay inside the menu as they do now.

**Rationale**: That matches the spec's replacement of the current icon-and-word button, and it keeps the menu on a Flowbite control.

**Alternatives considered**: A Flowbite avatar component plus a word label. Rejected because the spec says the picture replaces the word label, not that it sits beside it.
