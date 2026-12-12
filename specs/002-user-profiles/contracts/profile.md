# Profile contract

Pages and form actions for [spec.md](../spec.md). Paths are browser URLs. Mutations are form posts. Picture reads are a GET. Unauthorized and missing profiles use the same `Not found` result as a missing page.

## Viewing

| Method and path | Who | Result |
| --- | --- | --- |
| `GET /account` | Signed-in account holder | Profile form plus that person's groups and spaces. Email is visible. A missing profile still shows the username as the name, UTC, and day month year. |
| `GET /u/[username]` | Signed-in | Profile for that username, ignoring case. The owner also sees their email and a way to edit. Anyone else does not see the email. Lists follow [data-model.md](../data-model.md). |
| `GET /u/[username]` | Signed-out, or no such username | `Not found`. No name, email, or list. |
| `GET /u/[username]/picture` | Signed-in, and a picture is saved | The picture bytes and the stored content type. |
| `GET /u/[username]/picture` | Signed-out, unknown username, or no picture | `Not found` and no bytes. |

## Saving

Posts are allowed only for the signed-in account holder on `/account`. A signed-out post does not write and sends the person to sign in.

| Action | Result |
| --- | --- |
| Save details | Updates display name, email, timezone, date format, and location. A blank location clears it. An invalid name, email, timezone, or date format leaves the previous values and explains which field was refused. A duplicate email, ignoring case, leaves the previous email. |
| Upload picture | One PNG, JPEG, GIF, or WebP file up to 5 MB replaces the picture. Any other file leaves the previous picture and explains the refusal. |
| Remove picture | Clears the picture. Later picture requests are `Not found`. |

Username, password, and Discord actions on `/account` stay the actions already specified for the wiki. This contract does not change them.

## Account menu

| Viewer | Control | Menu |
| --- | --- | --- |
| Signed-in, picture saved | The picture only. Text name is the person's name. | Account, sign out, Light mode, Dark mode |
| Signed-in, no picture | The person's name. No generic person icon. | Account, sign out, Light mode, Dark mode |
| Signed-out | The word Account | Sign in, Light mode, Dark mode |

The selected appearance stays marked. Choosing one keeps the existing browser rule: `squirrelbase-theme` is `light` or `dark`, and a missing value follows the device.

## Dates

The home page "Updated" line and the history time use the viewer's date format and timezone from [data-model.md](../data-model.md). A viewer with no saved profile sees day month year in UTC.
