# Data model: User profiles

Profile fields are one row per account. Picture bytes are an object in the existing S3 bucket. Username, email, password, and sessions stay on the tables Better Auth already owns.

## Profile

| Field | Rule |
| --- | --- |
| `user_id` | Primary key. References `user.id`. Deleting the account deletes the profile. |
| `display_name` | Null until saved. When set, 1 to 80 characters after trim, not only spaces. The name people see is this value, otherwise `username_display`, otherwise `username`. |
| `timezone` | Null until saved. When set, one name from `Intl.supportedValuesOf('timeZone')`. Reads treat null as `UTC`. |
| `date_format` | `dmy`, `mdy`, or `ymd`. Null until saved. Reads treat null as `dmy`. |
| `location` | Null when empty or only spaces. At most 100 characters. Not used for access. |
| `picture_key` | Null when no picture. Otherwise the S3 object key, `profiles/` plus an unguessable id. Not the Better Auth `user.image` column. |
| `picture_type` | Null when no picture. Otherwise `image/png`, `image/jpeg`, `image/gif`, or `image/webp`. |
| `picture_bytes` | Null when no picture. Otherwise the stored size, 1 to 5 MB. |

There is no picture row in PostgreSQL. The bytes live only in the bucket.

## Email

`user.email` remains the only email. Updates must satisfy the existing unique index `user_email_lower`. A conflict does not change the stored email.

## What the name and picture are not

- The username and the display name are different. This feature does not change username validation.
- `user.image` is not the profile picture.
- Light mode and dark mode are not columns. They stay in this browser under `squirrelbase-theme`.

## Group on a profile

A group is included for the account holder when they created it or belong to it. The row records the group id, the group name, and whether this account created it.

Another viewer sees that group only when the viewer created it or belongs to it.

## Space on a profile

A space is included for the account holder when any of these is true:

- They created it, including a public space.
- It is private and they are invited.
- It is a group space and they belong to a group selected for it.

The row records the space id, the space name, the space slug, and whether this account created it.

A public space is not included only because the person can edit public pages.

Another viewer sees that space only when the existing readable-space rule allows them to read it.

## State changes

- First save creates the profile row.
- Saving a picture stores the new object, points `picture_key` at it, then deletes the previous object if there was one.
- Removing a picture deletes the object and sets the picture fields to null.
- A refused picture or a refused field leaves the previous row unchanged.
- Deleting the account deletes the profile row. The implementation also deletes the picture object when that account deletion exists. Account deletion itself stays out of scope.

## Dates shown in the wiki

A timestamp shown to a viewer is formatted with that viewer's `timezone` and `date_format`, using the null defaults above. The stored timestamp does not change.
