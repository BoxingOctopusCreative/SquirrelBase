# Feature Specification: Squirrelbase wiki

**Feature Branch**: `feature/wiki-app`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "You are building a full-stack SvelteKit wiki application called Squirrelbase backed by PostgreSQL. Users will authenticate either via email/username + password, or via OAuth (through Discord). The wiki editor should support markdown but also feature rich text editing."

## Clarifications

### Session 2026-12-01

- Q: Who is allowed to read the pages in a space? → A: Each space is public, private to invited people, or open only to selected groups.
- Q: Who can create, edit, delete, and restore pages inside a private space or a group space? → A: Anyone who can read a private or group space can also create, edit, delete, and restore its pages.
- Q: Where does a group's membership come from? → A: A group is a named list of Squirrelbase accounts, and membership is managed in Squirrelbase. Discord is only a way to sign in.
- Q: Who can create a space or a group, and who can change invites, members, and visibility? → A: Any signed-in person can create a space or a group. Only the creator can invite, remove members, select groups, and change visibility.

### Session 2026-12-02

- Q: Can an author upload an image and show it in a page? → A: Yes. A person who can edit a page can upload an image and embed it in that page. A reader who can read the page sees the image. A person who cannot read the page cannot retrieve the image. A file that is not an image is refused.
- Q: May an author show an image by pasting its web address, or only by uploading the image file? → A: An author may also paste a web address. Readers load that image from the other site.
- Q: How should a reader end up in dark mode? → A: The wiki starts from the device setting, and it remembers a manual choice.
- Q: How strong must text contrast be against its background in both light mode and dark mode? → A: At least 4.5:1 for ordinary text and 3:1 for large text, in both modes, on navigation, forms, page text, and the editor.
- Q: When a reader chooses light or dark mode, where should that choice follow them? → A: This browser only. Another device starts from its own setting until someone chooses there.
- Q: Where should a Lucide icon appear? → A: Replace word labels with Lucide icons when a control can be icon-only.
- Q: Which controls should show only a Lucide icon, with no word label? → A: The light and dark switch only.
- Q: When the wiki is in light mode, which icon should the switch show? → A: A sun while the wiki is light, and a moon while it is dark. The icon is the current mode.

### Session 2026-12-03

- Q: What should the wiki take from SquirrelBot's look? → A: Colors, fonts, and surfaces match SquirrelBot in both light and dark. Pages, navigation, and the wiki name stay Squirrelbase.
- Q: Should the main background be white only in light mode? → A: White main background in light mode only. Dark mode keeps a dark page. The top bar stays dark in both.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a published page (Priority: P1)

A visitor opens a public space, picks a page, and reads it as formatted writing. They do not need an account.

**Why this priority**: A wiki is only useful if someone can read a page. This slice stands on its own once any public page exists.

**Independent Test**: With one saved page in a public space, open Squirrelbase while signed out, open that page from the page list, and confirm the formatted writing matches what was saved.

**Acceptance Scenarios**:

1. **Given** a public space with at least one page, **When** a signed-out visitor opens that space's page list, **Then** they see its pages ordered by most recent update, and they can open one.
2. **Given** a page with headings, emphasis, lists, links, and a code block, **When** a visitor opens it, **Then** they see that formatting, not the raw authoring marks as the only view.
3. **Given** a page whose body contains text that looks like a program or a script, **When** a visitor opens it, **Then** that text is shown as writing and does not run.
4. **Given** a public space with no pages, **When** a signed-out visitor opens it, **Then** they see an empty state and a way to sign in.

---

### User Story 2 - Publish and revise a page (Priority: P1)

A signed-in author creates a page, writes it in markdown or in rich text, and saves. A reader then sees the same formatting. The author can switch modes without losing the draft.

**Why this priority**: Creating and correcting pages is the other half of the wiki. Password sign-in can be a prepared account for this test, so the editor can be proven on its own.

**Independent Test**: Sign in with a prepared account, create a page in a public space, apply formatting in rich text, switch to markdown, switch back, save, and read the page while signed out.

**Acceptance Scenarios**:

1. **Given** a signed-in author in a public space, **When** they create a page with a new title and a body and save, **Then** the page appears in that space's page list and a signed-out visitor can read it.
2. **Given** a signed-in author on the rich text editor, **When** they apply a heading, bold, italic, a list, a link, and a code block and save, **Then** a reader sees each of those formats.
3. **Given** a signed-in author on the markdown editor, **When** they write the same kinds of formatting and save, **Then** a reader sees the same formatted result.
4. **Given** an unsaved draft, **When** the author switches between markdown and rich text, **Then** the draft is still there in the other mode.
5. **Given** a page title already in use in that space, differing at most by letter case, **When** an author tries to create another page with that title in the same space, **Then** the save is refused and the existing page is unchanged. The same title may be saved in a different space.
6. **Given** an author opened a page and someone else saved it afterward, **When** the first author saves, **Then** the save is refused, their draft remains, and they can see the newer saved version.
7. **Given** a signed-out visitor, **When** they try to create, edit, or delete a page, **Then** the product asks them to sign in and does not change the page.
8. **Given** a signed-in author on an existing page, **When** they delete it, **Then** it disappears from the page list, from search, and from reading, and a link to that title is treated as a missing page.
9. **Given** a private space that invites Ada, **When** Ada creates, edits, deletes, or restores a page there, **Then** the change is saved. **When** a signed-in person who is not invited tries the same change, **Then** the page stays as it was.
10. **Given** a signed-in author who can edit a page, **When** they upload an image and embed it, then switch between markdown and rich text and save, **Then** a reader who can read the page sees that image. **When** a person who cannot read the page requests the image, **Then** they get the same result as a missing page.
11. **Given** a signed-in author who can edit a page, **When** they paste an image web address and save, **Then** a reader sees that image loaded from the other site.
10. **Given** a group space selected for the Keepers group, **When** a Keepers member creates, edits, deletes, or restores a page there, **Then** the change is saved. **When** a signed-in person who is not in Keepers tries the same change, **Then** the page stays as it was.

---

### User Story 3 - Sign in with email or username and a password (Priority: P1)

A person creates an account with a username, an email address, and a password. They later sign in with either the email or the username, plus the password. They can sign out and reset a forgotten password.

**Why this priority**: Only a signed-in person can change the wiki. This is the primary way to become that person.

**Independent Test**: Create an account, sign out, sign in with the username, sign out, sign in with the email, reject a wrong password, and complete a password reset.

**Acceptance Scenarios**:

1. **Given** a username and email that are not already used, **When** a person registers with a password of at least 12 characters, **Then** they are signed in and see a way to create a page.
2. **Given** an existing account, **When** the person signs in with the username and password, or with the email and password, **Then** they reach the same account.
3. **Given** a wrong password, or an unknown email or username, **When** the person tries to sign in, **Then** they stay signed out and see one message that the email, username, or password is incorrect.
4. **Given** five wrong passwords in a row for one account, **When** another password attempt is made before 15 minutes have passed, **Then** the attempt is refused even if the password is correct, and a correct password works after the pause.
5. **Given** a signed-in person, **When** they sign out, **Then** later visits see them as signed out until they sign in again.
6. **Given** a password account, **When** the person requests a reset and chooses a new password within 1 hour, **Then** the new password signs them in and the old password does not.
7. **Given** an unknown email, **When** a person requests a reset, **Then** they see the same confirmation as for a known email, and no account is changed.
8. **Given** a signed-in person, **When** they change their username to a new valid username, **Then** later saves show the new username and earlier revisions still show the username from the time of that save.

---

### User Story 4 - Sign in with Discord (Priority: P2)

A person signs in with Discord instead of a password. The first time, Squirrelbase creates an account for that Discord identity. A later Discord sign-in returns to the same account. A person who already uses a password can connect Discord while signed in.

**Why this priority**: Discord is the second door into the same wiki. Password accounts already cover publishing, so Discord can follow.

**Independent Test**: From signed out, approve Discord sign-in and confirm a new account. Sign out and sign in with Discord again. Separately, sign in with a password and connect Discord.

**Acceptance Scenarios**:

1. **Given** a signed-out person whose Discord identity is not connected yet, **When** they approve Discord sign-in, **Then** Squirrelbase creates an account and they are signed in.
2. **Given** an account already connected to that Discord identity, **When** they sign in with Discord, **Then** they return to that account.
3. **Given** a signed-in password account, **When** they connect Discord, **Then** both the password and Discord open that same account.
4. **Given** a password account whose email matches the Discord email, **When** a signed-out person signs in with Discord for the first time, **Then** Squirrelbase creates a separate account and leaves the password account unchanged.
5. **Given** a person who cancels or denies Discord, **When** they return, **Then** they are signed out and see that sign-in was cancelled.
6. **Given** a Discord-only account, **When** the signed-in person adds an email and a password, **Then** they can later sign in with either method.
7. **Given** an account with both a password and Discord, **When** the person disconnects Discord, **Then** Discord no longer opens that account and the password still does.
8. **Given** a Discord-only account, **When** the person tries to disconnect Discord, **Then** the connection stays until they add a password.
9. **Given** a Discord name that is already taken or that is not a valid username, **When** the first Discord sign-in creates an account, **Then** the account gets a unique valid username and the existing account with the taken name is unchanged.

---

### User Story 5 - Review and restore an earlier version (Priority: P2)

Each save keeps a version. A person who can read the page can read the history. A signed-in person who can read the page can restore an earlier version, which adds a new save rather than erasing the record.

**Why this priority**: Authors need a way to undo a bad edit. Reading and the first save are already useful without history.

**Independent Test**: Save a page twice with different text, open the older version, restore it, and confirm both the restored text and the full history.

**Acceptance Scenarios**:

1. **Given** a page saved more than once, **When** a person who can read that page opens its history, **Then** they see each saved body, the author username, and the time, newest first.
2. **Given** an earlier version of a page the person can read, **When** that signed-in person restores it, **Then** the page shows that body and the history still includes the version that was current before the restore.
3. **Given** a signed-out visitor and a page in a public space, **When** they open history, **Then** they can read older versions and they cannot restore one.

---

### User Story 6 - Find a page and follow a title link (Priority: P3)

A reader searches by words in the title or body. A page can link to another page by title. A link to a missing title offers a signed-in person the chance to create it.

**Why this priority**: Search and links matter once the wiki has more than a handful of pages. The first pages can be opened from the list.

**Independent Test**: Create two pages, link one title from the other, search for a word that appears in only one body, and follow a link to a title that does not exist.

**Acceptance Scenarios**:

1. **Given** a public page and a private page that both contain the same word, **When** a signed-out visitor searches for that word, **Then** they see the public page with its title and a short snippet, and the private page is absent.
2. **Given** a search with no matches, **When** the visitor searches, **Then** they see an empty result, not the full page list.
3. **Given** a page that links to an existing title in the same space, **When** a reader who can read that space follows the link, **Then** they land on that page.
4. **Given** a link to a title that does not exist in that public space, **When** a signed-in person follows it, **Then** they can create a page with that title. A signed-out visitor sees that the page is missing and is asked to sign in before creating it.

---

### User Story 7 - See only the spaces you are allowed to read (Priority: P1)

A person sees public spaces without an account. A private space is visible only to invited accounts. A group space is visible only to members of its selected groups. Everyone else gets the same result as a missing page, including in search and links.

**Why this priority**: Private and group writing is unsafe if a stranger can open it, find it in search, or learn that it exists.

**Independent Test**: Create one public page, one private page invited only to Ada, and one group page for the Keepers group. Open each page as Ada, as a Keepers member, as a signed-in outsider, and as a signed-out visitor.

**Acceptance Scenarios**:

1. **Given** a private space that invites Ada and does not invite Ben, **When** Ada opens one of its pages, **Then** she sees the page. **When** Ben or a signed-out visitor opens that page, searches for its title, or views the space list, **Then** they get the same result as a missing page and do not see the title.
2. **Given** a group space selected for the Keepers group, **When** a Keepers member opens one of its pages, **Then** they see the page. **When** a signed-in person who is not in Keepers opens it, **Then** they get the same result as a missing page.
3. **Given** a group space selected for both Keepers and Archivists, **When** a person who belongs only to Archivists opens one of its pages, **Then** they see the page.
4. **Given** a person who could read a private or group space, **When** their invite is removed or they leave every selected group, **Then** the next open, search, and space list hide that space.
5. **Given** Ada's account is not on the Keepers list, **When** Ada signs in with Discord and opens a space selected for Keepers, **Then** she gets the same result as a missing page. **When** her Squirrelbase account is added to Keepers, **Then** she can read that space.

---

### User Story 8 - Create a space or a group and control access (Priority: P1)

A signed-in person creates a public space, a private space, or a group. The creator invites people, adds members, selects groups, and changes visibility. Other people who can read and edit pages cannot change who has access.

**Why this priority**: Private and group spaces cannot exist for real readers until someone is allowed to create them and choose who gets in.

**Independent Test**: Sign in as Ada, create a private space and a group, invite Ben, and confirm Ben can edit pages but cannot invite Cara. Sign in as a third person and confirm they cannot see the private space.

**Acceptance Scenarios**:

1. **Given** a signed-in person, **When** they create a public space, **Then** they can add a page and a signed-out visitor can read it. **When** another signed-in person tries to change that space's visibility, **Then** the visibility stays public.
2. **Given** a signed-in creator, **When** they create a private space, **Then** they can read it and a person who was not invited gets the same result as a missing page. **When** the creator invites Ben, **Then** Ben can create and edit pages there. **When** Ben tries to invite Cara, **Then** Cara stays uninvited.
3. **Given** a signed-in creator, **When** they create a group, **Then** they are its first member. **When** they add Ben and select that group on a group space, **Then** Ben can read and edit there. **When** Ben tries to add Cara to the group, **Then** Cara stays out of the group.
4. **Given** a public space, **When** its creator changes it to private, **Then** a signed-out visitor gets the same result as a missing page on the next open, and the creator can still read it.
5. **Given** a signed-out visitor, **When** they try to create a space or a group, **Then** nothing is created and they are asked to sign in.
6. **Given** a group space whose only selected group is Keepers, **When** the creator deletes Keepers, **Then** former members can no longer read that space, and the creator can still select a different group.
7. **Given** a space with pages, **When** its creator deletes the space, **Then** those pages disappear from reading, search, and the space list, and the delete is permanent.

---

### User Story 9 - Read in light or dark mode (Priority: P2)

The wiki opens in the same light or dark mode as the device. A reader can switch. The switch shows a sun in light mode and a moon in dark mode, with no word label. That choice stays on this browser until the reader switches again. Another browser starts from its own device setting.

**Why this priority**: Reading is the main job of the wiki. A mode that matches the device, and a choice that sticks, lets people read without fighting the screen.

**Independent Test**: Open the wiki with no saved choice while the device is set to light, then while it is set to dark. Switch once, leave, and return in the same browser. Open another browser and confirm it still follows its device.

**Acceptance Scenarios**:

1. **Given** no saved choice and a device set to light, **When** a reader opens the wiki, **Then** the wiki is in light mode.
2. **Given** no saved choice and a device set to dark, **When** a reader opens the wiki, **Then** the wiki is in dark mode.
3. **Given** a reader who switches mode, **When** they leave and come back in the same browser, **Then** the wiki uses that choice instead of the device setting.
4. **Given** a reader who switches again, **When** they leave and come back in the same browser, **Then** the newer choice is the one in use.
5. **Given** a choice saved in one browser, **When** the reader opens the wiki in another browser that has no saved choice, **Then** that browser follows its own device setting.
6. **Given** either mode, **When** a reader looks at navigation, forms, page text, or the editor, **Then** ordinary text is at least 4.5:1 against its background and large text is at least 3:1.
7. **Given** the wiki is in light mode, **When** a reader looks at the light and dark switch, **Then** they see a Lucide sun, no word label, and the text name "Light mode".
8. **Given** the wiki is in dark mode, **When** a reader looks at the light and dark switch, **Then** they see a Lucide moon, no word label, and the text name "Dark mode".
9. **Given** any other control, **When** a reader looks at it, **Then** it keeps its word label.

---

### User Story 10 - See the SquirrelBot look (Priority: P2)

The wiki uses SquirrelBot's fonts. Dark mode keeps a dark page. Light mode uses a white main background. The top bar stays dark in both modes. The pages, the navigation items, and the name Squirrelbase stay the wiki's own.

**Why this priority**: Reading is easier when the screen matches a look people already know. The wiki is still Squirrelbase, not a copy of SquirrelBot's screens.

**Independent Test**: Open the wiki in light mode and in dark mode. Confirm the top bar is dark in both, the light-mode page background is white, and the dark-mode page stays dark. Confirm body text is at least 4.5:1 against its background. Confirm the wiki name is Squirrelbase.

**Acceptance Scenarios**:

1. **Given** light mode, **When** a reader looks at a page, **Then** the main background is white, body text on it is at least 4.5:1, body text uses Figtree, and headings use Familjen Grotesk.
2. **Given** dark mode, **When** a reader looks at a page, **Then** the page stays dark, body text on it is at least 4.5:1, body text uses Figtree, and headings use Familjen Grotesk.
3. **Given** either mode, **When** a reader looks at code, **Then** that code uses IBM Plex Mono.
4. **Given** any screen, **When** a reader looks at the name and the navigation, **Then** the name is Squirrelbase, the navigation items are the wiki's, and the top bar is dark.
5. **Given** either mode, **When** a reader reads the top bar, **Then** its text is at least 4.5:1 against that dark bar.

---

### Edge Cases

- A title is required. A body may be empty. A title longer than 200 characters, or a body longer than 200,000 characters, is refused.
- A username must be 3 to 32 characters, start with a letter, and use only letters, numbers, and hyphens. It must be unique ignoring letter case. An email must be a valid email address and unique ignoring letter case.
- A password shorter than 12 characters, or a password that is only spaces, is refused at registration and at reset.
- If Discord's display name is already taken, empty, or not a valid username, the new account gets a unique username that meets the username rules. The person can change it while signed in.
- If Discord does not share an email, the account still exists and can sign in with Discord. Password sign-in stays unavailable until the person adds an email and a password.
- A reset request for a Discord-only account shows the same confirmation as any other request and does not create a password.
- A reset link older than 1 hour does not change the password.
- Deleting a page removes it from reading, search, and the page list for people who could read its space. Links to it inside that space behave as links to a missing page. Delete is permanent.
- Two pages in the same space cannot share a title even when the only difference is letter case. The same title may exist in another space.
- A signed-out visitor, or a signed-in person who is not invited and is not in a selected group, cannot tell a hidden page from a page that does not exist.
- Removing the last invite from a private space, or removing the last selected group from a group space, hides its pages from everyone who is no longer allowed to read them.
- Joining a Discord server, gaining a Discord role, or signing in with Discord does not add or remove a Squirrelbase group membership.
- The creator of a private space is invited to it. Changing a space from public to private invites its creator, so the creator can still read it.
- The creator can change invites, members, selected groups, and visibility even after they remove their own read access.
- A person who can read and edit a space cannot invite, remove members, select groups, change visibility, or delete that space or its groups.
- Deleting a space permanently removes its pages. Deleting a group removes it from every space that selected it. A space with no selected groups left is readable by no one until its creator selects a group.
- A save that loses the race to a newer save does not overwrite that newer save.
- Repeated password failures pause password sign-in for that account for 15 minutes. Discord sign-in is not paused by password failures.
- A session lasts until the person signs out or 30 days have passed since sign-in, whichever comes first.
- A person who can edit a page can upload an image into it. A file that is not an image is refused, and the page is unchanged. Switching editor modes keeps the image in the unsaved draft. A person who cannot read the page cannot retrieve the uploaded image.
- An author may also paste an image web address that starts with http:// or https://. Readers load that image from the other site. Any other kind of address is shown as text, not as an image.
- A reader who has not chosen a mode in this browser follows a later change in the device setting. A choice in one browser stays there when the device setting changes, and it does not change any other browser. Signing in or signing out does not move the choice to another browser.
- Text that falls below 4.5:1 for ordinary text, or below 3:1 for large text, is not acceptable in light mode or in dark mode. This covers navigation, forms, page text, and the editor.
- The light and dark switch is the only control that shows a Lucide icon and no word label. A sun means the wiki is in light mode. A moon means it is in dark mode. The text name matches that mode. Every other control keeps its word label.
- The wiki does not copy SquirrelBot's logo, sign-in layout, or product name. Light mode uses a white main background. Dark mode keeps a dark page. The top bar stays dark in both modes. Body text stays at least 4.5:1 against its background.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A signed-out visitor MUST be able to read pages and page history in a public space. They MUST NOT see pages, titles, history, or search matches from a private space or a group space.
- **FR-002**: A person MUST be able to open a list of the spaces they are allowed to read, and a list of pages in one of those spaces ordered by most recent update.
- **FR-003**: When a public space has no pages, a visitor MUST see an empty state, and a signed-in person MUST see a way to create the first page.
- **FR-004**: A signed-in person who can read a space MUST be able to create, edit, delete, and restore its pages. That set is every signed-in person for a public space, every invited account for a private space, and every member of a selected group for a group space. A person who cannot read a space MUST NOT create, edit, delete, or restore its pages. A signed-out visitor MUST NOT create, edit, delete, or restore pages.
- **FR-005**: A page title MUST be unique within its space, compared without regard to letter case, and MUST be 1 to 200 characters. The same title MAY exist in another space. The body MAY be empty and MUST NOT exceed 200,000 characters.
- **FR-006**: Readers MUST see page content as formatted writing, including paragraphs, headings, bold, italic, bulleted lists, numbered lists, links, code blocks, and embedded images.
- **FR-007**: An author MUST be able to edit one page either as markdown or as rich text, and both modes MUST change the same page.
- **FR-008**: Switching between markdown and rich text MUST keep the unsaved draft.
- **FR-009**: Saving from either mode MUST make the same formatting visible to readers.
- **FR-010**: Page content MUST be shown as content and MUST NOT run as a program in the reader's browser.
- **FR-011**: If the page was saved by someone else after the author opened it, the later save MUST be refused, the author's draft MUST be kept, and the newer saved version MUST be shown.
- **FR-012**: Each successful save MUST record a version with the body, the author username at that time, and the time. A later username change MUST NOT rewrite older versions.
- **FR-013**: A person who can read a page MUST be able to read its earlier versions, newest first. A signed-in person who can read the page MUST be able to restore an earlier version by creating a new version, without removing history.
- **FR-014**: Deleting a page MUST remove it from reading, search, and the page list for people who could read that space. The delete MUST be permanent.
- **FR-015**: A person MUST be able to search by words in the title or the body and see the title and a short snippet for each match. Search MUST return only pages from spaces the searcher is allowed to read.
- **FR-016**: A page MUST be able to link to another page by title in the same space. A missing title in a space the reader can read MUST be recognizable as missing, and a signed-in person who can read that space and follows it MUST be able to create that page. A link MUST NOT reveal a page in a space the reader cannot read.
- **FR-017**: A person MUST be able to register with a username, an email address, and a password, and then be signed in.
- **FR-018**: Usernames MUST be 3 to 32 characters, start with a letter, contain only letters, numbers, and hyphens, and be unique ignoring letter case. Email addresses MUST be valid and unique ignoring letter case.
- **FR-019**: Passwords MUST be at least 12 characters and MUST NOT be only spaces.
- **FR-020**: A person MUST be able to sign in with either the email address or the username, plus the password.
- **FR-021**: A failed password sign-in MUST leave the person signed out and MUST use the same message whether the account exists or not.
- **FR-022**: After five wrong passwords in a row for one account, password sign-in for that account MUST pause for 15 minutes.
- **FR-023**: A person MUST be able to sign out. A session MUST end on sign-out or 30 days after sign-in, whichever comes first.
- **FR-024**: A person MUST be able to request a password reset and set a new password from a link that works for 1 hour. Unknown emails and Discord-only accounts MUST receive the same visible confirmation, and MUST NOT reveal whether an account exists.
- **FR-025**: A person MUST be able to sign in with Discord. The first approval for an unconnected Discord identity MUST create an account and sign them in. A later approval MUST open that same account.
- **FR-026**: Cancelling or denying Discord MUST leave the person signed out and explain that sign-in was cancelled.
- **FR-027**: Discord sign-in MUST NOT attach itself to an existing password account only because the email addresses match.
- **FR-028**: A signed-in person MUST be able to connect Discord to their account and add an email and password to a Discord-only account. They MUST be able to disconnect Discord only when the account also has a password.
- **FR-029**: A signed-in person MUST be able to change their username, still subject to the username rules.
- **FR-030**: When a new Discord account would take a username that is missing, already in use, or not a valid username, the system MUST assign a unique username that meets the username rules.
- **FR-031**: A space MUST be public, private, or group. A public space MUST be readable without an account. A private space MUST be readable only by invited accounts. A group space MUST be readable only by accounts that belong to at least one of its selected groups.
- **FR-032**: A group space MUST be able to select more than one group. An account MUST be able to belong to more than one group. Membership in any selected group MUST be enough to read that space.
- **FR-033**: A person who is not allowed to read a space MUST get the same result as a missing page when they request one of its pages, and MUST NOT see its titles in space lists, page lists, search, history, or links.
- **FR-034**: When an invite is removed, or an account is no longer in any selected group for a group space, that account MUST lose read access on the next request.
- **FR-035**: A group MUST be a named list of Squirrelbase accounts, with a name unique ignoring letter case. Membership MUST be changed in Squirrelbase. Signing in with Discord, or belonging to a Discord server or role, MUST NOT add or remove group membership.
- **FR-036**: A signed-in person MUST be able to create a public space, a private space, and a group. A signed-out visitor MUST NOT be able to create a space or a group.
- **FR-037**: The creator of a private space MUST be invited to it. Changing a space to private MUST invite its creator. The creator of a group MUST be its first member.
- **FR-038**: Only the creator of a space MUST be able to invite or remove accounts, select or clear groups, change visibility, and delete that space. Only the creator of a group MUST be able to add or remove its members and delete that group. A person who can only read or edit MUST NOT do those things.
- **FR-039**: The creator MUST be able to change access for that space or group even when they cannot currently read its pages.
- **FR-040**: A change to visibility, invites, members, or selected groups MUST apply on the next request. Deleting a space MUST permanently remove its pages from reading, search, and lists. Deleting a group MUST remove it from every space that selected it.
- **FR-041**: A person who can edit a page MUST be able to upload an image and embed it in that page. The image MUST remain in the draft when the author switches between markdown and rich text. A reader who can read the page MUST see the image. A person who cannot read the page MUST NOT retrieve the uploaded image and MUST get the same result as a missing page. A file that is not an image MUST be refused, and the page MUST stay unchanged. The image MUST be shown as content and MUST NOT run as a program.
- **FR-042**: A person who can edit a page MUST be able to embed an image by pasting a web address that starts with http:// or https://. A reader MUST load that image from the other site. An address that does not start with http:// or https:// MUST be shown as text and MUST NOT be requested as an image.
- **FR-043**: The wiki MUST open in light mode when the device is set to light, and in dark mode when the device is set to dark, unless the reader has chosen a mode in this browser. A reader MUST be able to choose light or dark. That choice MUST stay in this browser until the reader chooses again. It MUST NOT follow the account to another browser. Another browser with no saved choice MUST follow its own device setting.
- **FR-044**: In both light mode and dark mode, ordinary text MUST be at least 4.5:1 against its background, and large text MUST be at least 3:1. This MUST hold for navigation, forms, page text, and the editor.
- **FR-045**: The light and dark switch MUST show a Lucide sun while the wiki is in light mode, and a Lucide moon while the wiki is in dark mode. It MUST NOT show a word label. Its text name MUST be "Light mode" in light mode and "Dark mode" in dark mode. Every other control MUST keep its word label.
- **FR-046**: Body text MUST use Figtree. Headings MUST use Familjen Grotesk. Code MUST use IBM Plex Mono. In light mode the main background MUST be white, and body text on it MUST be at least 4.5:1. Dark mode MUST keep a dark page, and body text on it MUST be at least 4.5:1. The top bar MUST stay dark in both modes, and text on that bar MUST be at least 4.5:1. Pages, navigation items, and the name Squirrelbase MUST stay the wiki's own. FR-044 still applies.

### Key Entities *(include if feature involves data)*

- **Account**: A person who can sign in. It has a username, an optional email address, an optional password, and an optional Discord connection. A revision records this username as the author. An account can belong to zero or more groups and can be invited to zero or more private spaces. A light or dark choice is not stored on the account.
- **Group**: A named list of Squirrelbase accounts with one creator. The name is unique, ignoring letter case. The creator is the first member and the only person who can add or remove members or delete the group. Membership is changed in Squirrelbase, not by Discord. Membership decides who can read a group space that selects the group.
- **Space**: A named collection of pages with one creator and one visibility: public, private, or group. A private space has invited accounts, including its creator. A group space has the groups its creator has selected. Only the creator can change invites, selected groups, visibility, or delete the space. Space names are unique, ignoring letter case.
- **Page**: A titled piece of writing in one space. It has a title, a current body, the time of the last save, and the username of the last author. Titles are unique inside the space, ignoring letter case. The body may embed an uploaded image or an image web address.
- **Image**: A picture shown in a page. An uploaded image was added by someone who can edit that page, and a person who cannot read the page cannot retrieve it. A pasted image is a web address, and the reader's browser loads it from the other site.
- **Revision**: One saved body of a page, with the author username and the time. A page has one or more revisions. Restoring an older revision adds another revision.
- **Page link**: A connection from one page's body to another page title in the same space. The target may or may not exist yet.
- **Sign-in session**: The period during which a person is signed in, started by a password sign-in or a Discord sign-in, and ended by sign-out or by the 30-day limit.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time author can create a password account and publish a formatted page in under 5 minutes.
- **SC-002**: A reader who opens a saved page from the page list sees its formatted content within 3 seconds of choosing it.
- **SC-003**: In a test with 20 first-time authors, at least 19 publish a page on the first attempt without help.
- **SC-004**: On a sample of 20 pages, every page saved from markdown and every page saved from rich text shows the reader the same headings, emphasis, lists, links, and code blocks the author applied.
- **SC-005**: A returning person can sign in with email or username and a password, or with Discord, and reach the wiki in under 1 minute.
- **SC-006**: In a test of 50 wrong-password attempts across known and unknown accounts, all 50 stay signed out and show the same failure message.
- **SC-007**: After an author saves a page and leaves, the saved title and body are unchanged when they come back.
- **SC-008**: When two authors edit the same page and the second save happens after the first save, the second save is refused and the first author's text remains, in all of 10 trials. The second author still has their draft.
- **SC-009**: In a test of 20 pages in private or group spaces, a person who is not allowed to read them sees none of those titles or bodies in the space list, page list, search, history, or a direct open. All 20 stay hidden.
- **SC-010**: In a test of 10 uploaded images, every reader who can open the page sees the image, and every person who cannot read the page gets the same result as a missing page when they request the image. All 10 stay hidden from those people.
- **SC-011**: In 10 trials with no saved choice, the wiki matches the device setting every time. In 10 trials after a reader switches mode, a later visit in the same browser uses that choice every time. In 10 trials, a second browser with no saved choice still matches its own device setting.
- **SC-012**: In both modes, a sample of navigation, forms, page text, and the editor shows ordinary text at 4.5:1 or higher and large text at 3:1 or higher, with no failing sample.
- **SC-013**: In light mode the main background is white and body text on it is at least 4.5:1. In dark mode the page stays dark and body text on it is at least 4.5:1. In both modes the top bar is dark and its text is at least 4.5:1. Body text is Figtree, headings are Familjen Grotesk, and code is IBM Plex Mono. The name is Squirrelbase, and the navigation items are the wiki's.

## Assumptions

- Squirrelbase contains one or more spaces. Each space is public, private to invited accounts, or limited to one or more selected groups. A person reads a group space when they belong to any selected group. There is no separate per-page permission.
- A public space can be read without an account. A signed-in person who can read a space can create, edit, delete, and restore its pages. For a public space that is any signed-in person. For a private space that is each invited account. For a group space that is each member of a selected group. A signed-out visitor cannot change pages.
- The sign-in identifier for a password is either the email address or the username, plus the password. Registration collects all three: username, email, and password.
- One account can have a password, a Discord connection, or both. Matching email addresses do not merge accounts by themselves. Discord does not grant membership in a group. Group membership is a list of accounts kept in Squirrelbase.
- A new Discord account uses the Discord display name as its username when that name fits the username rules and is free. Otherwise it receives a unique username that fits those rules.
- Both editor modes edit one body. Readers always see formatted writing. The supported formatting is paragraphs, headings, bold, italic, bulleted lists, numbered lists, links, code blocks, and embedded images.
- Authors may link to an address outside the wiki. A person who can edit a page may upload an image and embed it in that page, and may also embed an image by pasting an http:// or https:// address. Readers load a pasted image from the other site. A file that is not an image is refused.
- Delete is permanent. There is no trash and no public copy of a deleted page.
- People do not edit the same draft live together. The product protects the last successful save when a later save is based on an older copy.
- A password reset link is sent to the account email. Delivery of that message depends on the email provider. Discord sign-in depends on Discord being available and on the person approving access there.
- Any signed-in person can create a space or a group. Only the creator can invite, remove members, select groups, change visibility, or delete that space or group. The creator role cannot be transferred. Deleting an account is out of scope, so the creator remains.
- This version is a website used in a desktop or phone browser. Native apps, comments, talk pages, and site-wide administrator roles are out of scope.
- The wiki has a light mode and a dark mode. With no saved choice it follows the device. A reader's own choice stays in that browser until they choose again, and it does not follow the account. Ordinary text stays at least 4.5:1 against its background, and large text stays at least 3:1, in both modes.
- Lucide supplies the icon for the light and dark switch. A sun means light mode and a moon means dark mode. That switch is the only control that drops its word label. Its text name names the current mode. Every other control keeps its word label.
- Body text is Figtree, headings are Familjen Grotesk, and code is IBM Plex Mono. Light mode uses a white main background. Dark mode keeps a dark page. The top bar stays dark in both modes. Body text stays at least 4.5:1 against its background. Pages, navigation items, and the name Squirrelbase stay the wiki's own.
- The request names a delivery stack. This specification records what people can see and do. Application framework choices stay in planning.
