# Feature Specification: User profiles

**Feature Branch**: `002-user-profiles`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "User profiles should include a name, email, profile picture, timezone, date format, location, and the groups and spaces the person belongs to or created. The profile picture is kept in the wiki's remote file storage. The account menu should show that picture."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Save a personal profile (Priority: P1)

A signed-in person opens their profile and sets the details other people use to recognize them. They can set a name, keep their email current, choose how dates and times appear for them, add a location, and add or replace a profile picture.

**Why this priority**: The profile is the source for the name, picture, and date preferences used everywhere else.

**Independent Test**: Sign in, open the profile, save each field, leave, and return. The saved values are still there.

**Acceptance Scenarios**:

1. **Given** a signed-in person with no profile picture, **When** they save a name, email, timezone, date format, location, and a picture, **Then** the profile shows those values the next time they open it.
2. **Given** a saved profile picture, **When** the person removes it, **Then** the profile shows no picture and the previous picture is no longer available.
3. **Given** an email already used by another account, **When** the person tries to save that email, **Then** the profile keeps the previous email and explains that the address is already in use.
4. **Given** a picture that is not a PNG, JPEG, GIF, or WebP, or a picture larger than 5 MB, **When** the person tries to save it, **Then** the previous picture stays in place and the profile explains why the new picture was refused.

---

### User Story 2 - Account menu shows the picture (Priority: P2)

The account menu in the top bar shows the person's profile picture instead of a generic person icon with a word label.

**Why this priority**: The picture is how the person recognizes their own menu, and it depends on the profile from the first story.

**Independent Test**: Save a profile picture, open any page, and confirm the account menu control shows that picture. Choose light mode and dark mode from the same menu.

**Acceptance Scenarios**:

1. **Given** a signed-in person with a profile picture, **When** any page loads, **Then** the account menu control shows that picture and its text name is the person's name.
2. **Given** a signed-in person with no profile picture, **When** any page loads, **Then** the account menu control shows the person's name and does not pretend a picture is set.
3. **Given** a signed-out visitor, **When** any page loads, **Then** the account menu control says Account and the menu offers sign-in plus the light and dark appearance choices.
4. **Given** the account menu is open, **When** the person chooses light mode or dark mode, **Then** the wiki uses that choice and the selected choice stays marked.

---

### User Story 3 - See memberships without leaking private ones (Priority: P3)

The profile lists the groups the person belongs to or created, and the spaces they created, were invited to, or can read through a group. Another signed-in person can open that profile, but only sees memberships they are also allowed to see. Email stays private to the account holder.

**Why this priority**: Membership lists are useful only when they do not reveal a private or group space to someone outside it.

**Independent Test**: Create a private space and a group. Open the owner's profile as the owner, then as a signed-in person who cannot read that space. Compare the two lists.

**Acceptance Scenarios**:

1. **Given** a person who created a space, was invited to a private space, and belongs to a group, **When** they open their own profile, **Then** each of those groups and spaces is listed, and a group or space they created is marked as created by them.
2. **Given** a signed-in viewer who cannot read a private space, **When** they open the profile of someone invited to that space, **Then** the private space is absent from the list and the profile does not show the owner's email.
3. **Given** a signed-out visitor, **When** they request a profile, **Then** the result is the same not-found result used for a missing page, with no name, email, or picture.
4. **Given** a person who belongs to no groups and no qualifying spaces, **When** they open their profile, **Then** both lists are empty and say so.

---

### Edge Cases

- A name that is empty or only spaces is refused, and the previous name stays.
- A location that is only spaces is stored as no location.
- A timezone or date format outside the allowed choices is refused, and the previous choice stays.
- A person with no saved timezone yet sees dates in Coordinated Universal Time until they save one.
- Replacing a picture removes the previous picture from view. The menu shows the new picture on the next page.
- A viewer who cannot open the profile receives no picture bytes, including by requesting the picture address directly.
- A public space is not listed only because the person can edit public pages. It is listed when they created it.
- The username remains the sign-in name. This feature does not change how usernames, passwords, or Discord connections are managed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A signed-in person MUST be able to open their own profile.
- **FR-002**: The profile MUST show a name, username, email, profile picture, timezone, date format, location, groups, and spaces.
- **FR-003**: The account holder MUST be able to change their name, email, profile picture, timezone, date format, and location. Another person MUST NOT be able to change those fields.
- **FR-004**: The name MUST be 1 to 80 characters and MUST NOT be only spaces. An account that has no saved name yet MUST show the current username until a name is saved.
- **FR-005**: The email MUST stay unique, ignoring letter case. Only the account holder sees the email on the profile.
- **FR-006**: A profile picture MUST be optional. An accepted picture MUST be a PNG, JPEG, GIF, or WebP file of at most 5 MB. The account holder MUST be able to replace or remove it.
- **FR-007**: Profile pictures MUST be kept in the wiki's remote file storage, the same storage used for page images. The picture MUST NOT be kept inside the account record. A person who cannot open the profile MUST get the same not-found result used for a missing page, and MUST receive no picture bytes.
- **FR-008**: The timezone MUST be one named timezone. Until the person saves one, dates and times shown to them MUST use Coordinated Universal Time.
- **FR-009**: The date format MUST be one of: day month year, month day year, or year month day. The default MUST be day month year. Dates and times the wiki shows to that person MUST use their saved date format and timezone.
- **FR-010**: Location MUST be optional, at most 100 characters, and MUST NOT grant or remove access to any space or group.
- **FR-011**: The profile MUST list every group the person belongs to, and MUST mark a group they created.
- **FR-012**: The profile MUST list every space the person created, every private space they are invited to, and every group space they can read because they belong to a selected group. It MUST NOT list a public space merely because the person can edit public pages.
- **FR-013**: On someone else's profile, a signed-in viewer MUST see a group or space only when that viewer can also see it. The account holder MUST see their own full lists.
- **FR-014**: Any signed-in person MUST be able to open another person's profile. A signed-out visitor MUST NOT. A hidden profile and a missing profile MUST look the same.
- **FR-015**: When a profile picture is set, the account menu control MUST show that picture and MUST NOT show a generic person icon with a word label. The control's text name MUST be the person's name.
- **FR-016**: When no profile picture is set, a signed-in person's account menu control MUST show their name. A signed-out visitor's control MUST say Account.
- **FR-017**: The account menu MUST still offer the account holder's account actions, sign-out, sign-in when signed out, and the light mode and dark mode choices. The selected appearance MUST stay marked.

### Key Entities

- **Profile**: The personal details for one account: name, username, email, timezone, date format, and location. The username and email already belong to the account. The other fields belong to the profile.
- **Profile picture**: An optional picture file for one account, kept in remote file storage and shown on the profile and the account menu.
- **Group membership**: A person's place in a group, including whether they created that group.
- **Space membership**: A person's place in a space as its creator, as an invited person, or as a member of a group selected for that space.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A signed-in person can review and save their name, email, timezone, date format, location, and profile picture in under 2 minutes.
- **SC-002**: After a picture is saved, the account menu on the next page shows that picture and does not show a generic person icon with a word label.
- **SC-003**: A person who cannot open a profile cannot retrieve its picture. The result matches a profile that does not exist.
- **SC-004**: Dates and times shown to a person follow that person's saved timezone and date format.
- **SC-005**: The account holder sees every qualifying group and space on their own profile. A different signed-in viewer sees only the groups and spaces that viewer can also see, and never sees the holder's email.
- **SC-006**: Saving an email that another account already uses leaves the previous email unchanged.

## Assumptions

- The username remains the sign-in name. Changing a username, password, or Discord connection stays on the existing account behavior and is out of scope here.
- "Name" is what the person wants to be called. It can differ from the username.
- The three date formats are day month year (12 Dec 2026), month day year (Dec 12, 2026), and year month day (2026-12-12).
- A named timezone means a standard zone name such as America/New_York or Europe/London.
- Picture limits match page images: PNG, JPEG, GIF, or WebP, up to 5 MB.
- Profile pictures use the wiki's existing remote file storage for uploads. How that storage is run on a developer's machine is recorded outside this specification.
- Location is a place name the person types. It is not a map and it is not used for access.
- A space the person created counts as theirs even when the space is public.
- Site administration and account deletion stay out of scope.
- Appearance stays a choice in this browser. It is not stored on the profile.
