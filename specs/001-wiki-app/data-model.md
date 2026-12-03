# Data model: Squirrelbase wiki

PostgreSQL via Drizzle. Better Auth owns `user`, `session`, `account`, and `verification`. The wiki tables reference `user.id`. Names below are the logical model. Column names in the migration follow the Drizzle schema that `sv add better-auth` generates, plus these tables.

Access rules for queries are in [contracts/access.md](contracts/access.md).

## User (Better Auth)

An account that can sign in.

| Field | Rules |
| --- | --- |
| id | Primary key, assigned by Better Auth |
| email | Optional. Unique on `lower(email)` when present. Required for password sign-in |
| email_verified | Boolean from Better Auth |
| username | 3 to 32 characters, starts with a letter, then letters, numbers, and hyphens. Unique on `lower(username)` |
| username_display | The username as typed, used on revisions and in the UI. Sign-in matches `lower(username)` |
| name | Display label from Better Auth. Not the wiki username |
| created_at, updated_at | Timestamps |

A Discord-only user may have a null email and no password. Password sign-in refuses that user with the same message as a bad password.

A light or dark choice is not a column. It is `squirrelbase-theme` in this browser, `light` or `dark`, or absent. Absent follows the device. Colors and fonts are not stored.

### User security

One row per user. Created on the first password failure or the first successful password set.

| Field | Rules |
| --- | --- |
| user_id | Primary key, foreign key to `user` |
| password_failed_count | Integer, default 0 |
| password_locked_until | Null, or the time when password sign-in works again |

After 5 wrong passwords, set `password_locked_until` to 15 minutes after that failure and reject further password attempts until then. A success, or the end of the pause, resets the count. Discord sign-in does not change this row.

### Session (Better Auth)

| Field | Rules |
| --- | --- |
| id | Primary key |
| user_id | Foreign key to `user` |
| expires_at | 30 days after sign-in |
| token | Stored hashed by Better Auth. The cookie holds the client token |

Sign-out deletes the session. A request after `expires_at` is signed out.

### OAuth account (Better Auth `account`)

| Field | Rules |
| --- | --- |
| user_id | Foreign key to `user` |
| provider_id | `discord` for Discord, or the credential provider for a password |
| account_id | Discord user id when the provider is Discord |

A signed-out Discord callback must not attach this row to an existing user because the emails match. A signed-in person may add a Discord row. Removing it is refused when the user has no password.

## Group

| Field | Rules |
| --- | --- |
| id | Primary key |
| name | Required. Unique on `lower(name)` |
| creator_id | Foreign key to `user`. Immutable |
| created_at | Timestamp |

Creating a group also inserts a `group_member` row for `creator_id`.

### Group member

| Field | Rules |
| --- | --- |
| group_id, user_id | Composite primary key |
| created_at | Timestamp |

Only `group.creator_id` may insert or delete these rows, or delete the group. Deleting a group deletes its member rows and its `space_group` rows.

## Space

| Field | Rules |
| --- | --- |
| id | Primary key |
| name | Required. Unique on `lower(name)` |
| slug | Unique, derived from the name, used in the URL |
| visibility | `public`, `private`, or `group` |
| creator_id | Foreign key to `user`. Immutable |
| created_at, updated_at | Timestamps |

### Space invite

| Field | Rules |
| --- | --- |
| space_id, user_id | Composite primary key |

Used when `visibility` is `private`. Creating a private space invites `creator_id`. Changing a space to `private` inserts the creator if they are missing. Only the creator may insert or delete invites.

### Space group

| Field | Rules |
| --- | --- |
| space_id, group_id | Composite primary key |

Used when `visibility` is `group`. A space may select zero or more groups. Membership in any selected group grants read access. Only the space creator may insert or delete these rows.

### Visibility transitions

The creator may set `visibility` to any of the three values.

- To `private`: invite the creator, then readers are the invite rows.
- To `group`: readers are members of the selected groups. Zero groups means nobody can read. The creator can still open the access screen.
- To `public`: any visitor can read. Invites and selected groups may remain stored and start applying again if the visibility changes back.

The new rule applies on the next request. No cached page is reused across users.

Deleting a space deletes its pages, revisions, invites, and selected-group rows. The delete is permanent.

## Page

| Field | Rules |
| --- | --- |
| id | Primary key |
| space_id | Foreign key to `space` |
| title | 1 to 200 characters. Unique inside the space on `lower(title)` |
| slug | Unique inside the space, derived from the title |
| body | Markdown. May be empty. At most 200,000 characters |
| version | Integer, starts at 1, increments on each successful save or restore |
| updated_at | Timestamp of the latest save |
| search_vector | Generated `tsvector` on title and body, `simple` configuration, GIN index |

A save is one transaction:

1. Update the page where `id` and `version` match the editor's version.
2. If no row updates, stop and return the current saved body. Do not change the page.
3. Insert a revision with the new body, the author's `username_display`, and the new version.

### Revision

| Field | Rules |
| --- | --- |
| id | Primary key |
| page_id | Foreign key to `page` |
| body | Markdown at that save |
| author_username | Copy of `username_display` at save time. A later username change does not update this column |
| version | The page version this save produced |
| created_at | Timestamp |

Rows are ordered by `version` descending for history. Restore copies an older `body` onto the page and inserts a new revision. It does not delete the revision that was current.

Deleting a page deletes its revisions, its `page_image` rows, and the matching S3 objects. Links to that title behave as missing titles.

## Page image

One row per uploaded file. The bytes live in the S3 bucket, not in PostgreSQL.

| Field | Rules |
| --- | --- |
| id | Primary key. Random, used in the image URL |
| page_id | Foreign key to `page` |
| object_key | The key in the S3 bucket. Not derived from the page title |
| content_type | `image/png`, `image/jpeg`, `image/gif`, or `image/webp` |
| byte_size | Integer, at most 5 MB |
| created_at | Timestamp |

A file that fails the type or size check creates no row and no object. A pasted `http` or `https` image is not a row. It remains an address in the Markdown body.

## Page link

Not a table. On render, `[[Page title]]` in the body is a link to the title in the same space. The target is resolved with the same access check as opening that page. A title with no visible page is a missing-page link. A signed-in reader of the space may follow it to the create form with that title. External links are only `http` and `https`.

## Relationships

- A user creates zero or more groups and spaces.
- A user belongs to zero or more groups.
- A user is invited to zero or more private spaces.
- A space has many pages.
- A page has one or more revisions.
- A page has zero or more uploaded images.
- A group space selects zero or more groups.
