# Quickstart: User profiles

Validate [spec.md](spec.md) against a running wiki. Setup for the database and the file bucket is the existing local testing record, not this guide. Expected routes are in [contracts/profile.md](contracts/profile.md).

## Own profile

1. Sign in.
2. Open Account.
3. Save a name, a timezone, a date format, and a location.
4. Leave the page and open Account again.

Expected: the saved values are still there. The name is 1 to 80 characters. A blank name is refused and the previous name remains. A location of only spaces is cleared.

## Email

1. Save an email that another account already uses, changing only letter case or using the same address.
2. Save an email no account uses.

Expected: the first save does not change the stored email and says the address is in use. The second save shows the new email on Account and does not show it on that person's public profile URL.

## Picture

1. Upload a PNG, JPEG, GIF, or WebP file at or under 5 MB.
2. Reload any page.

Expected: the account menu shows that picture and its text name is the person's name. It does not show a generic person icon with a word label.

3. Request the picture address while signed out.
4. Upload a file that is not one of those types, or a file over 5 MB.
5. Remove the picture and reload.

Expected: the signed-out request is `Not found` and returns no bytes. The bad upload leaves the previous picture and explains the refusal. After removal, the menu shows the name and the picture address is `Not found`.

## Someone else's profile

1. As the owner, create a group, create a private space, and get invited to another private space.
2. Open the profile from Account and from `/u/` plus the username.
3. Sign in as someone who cannot read that private space and open the same profile URL.
4. Sign out and open the same URL.

Expected: the owner sees the group, the created space, and the invited space, with created ones marked, and sees their email. The other person does not see the private space or the email, and sees a group only when they belong to it or created it. The signed-out visit is `Not found`.

## Dates

1. Save timezone `UTC` and date format day month year.
2. Open Home and History for a page with a known time.
3. Save month day year, then year month day, and look again.

Expected: the home "Updated" line and the history time follow the saved format and timezone. With no profile saved, both use day month year in UTC.
