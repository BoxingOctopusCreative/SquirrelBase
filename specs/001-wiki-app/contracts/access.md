# Access contract

Every read and every mutation uses this contract. Hidden and missing resources both return HTTP 404 with the message `Not found` and no title, snippet, or body from the hidden record.

A user id is null for a signed-out visitor.

## Who can read a space

A space is readable when any of these is true:

- `visibility` is `public`.
- `visibility` is `private` and `space_invite` has `(space_id, user_id)`.
- `visibility` is `group` and the user has a `group_member` row for at least one `space_group` row on that space.

The space list, the page list, search, history, and a direct page open all use this test inside the query. A failed test is a 404, not an empty body with the real title.

## Who can change pages

The user is signed in and can read the space. They may create, edit, delete, and restore pages there. A signed-out visitor receives the sign-in page instead of a saved change, and the page stays as it was.

A save also requires the submitted `version` to equal `page.version`. Otherwise the save is refused, the stored page stays at the newer version, and the response includes that newer body so the client can show it without clearing the draft.

## Who can change access

Only `space.creator_id` may invite, remove invites, select or clear groups, change visibility, or delete that space.

Only `group.creator_id` may add or remove members or delete that group.

This check is `creator_id = user_id`. It does not require the creator to currently be able to read the pages. A reader who is not the creator gets a refusal, and the membership or visibility stays as it was.

Deleting a group removes its `space_group` rows before the next read. A group space with no selected groups left is readable by nobody.

## Search and links

Search returns only pages in spaces the searcher can read. A snippet is taken from that allowed page.

`[[Page title]]` resolves only inside the current space, and only to a page the reader can already read. A missing title in a readable space is shown as missing. It is not a 404 of a hidden page in another space.

## Images

An uploaded image uses the same read test as its page. The image route returns 404, with no bytes, when that test fails. A pasted `http` or `https` image is loaded by the reader's browser from the other site. The server does not fetch it and does not apply the read test to that other site.

## Management screens

The access screen for a space loads for the creator even when they cannot read the pages. It lists invites and selected groups. It does not list page bodies.

The member screen for a group loads for the creator. It lists members.
