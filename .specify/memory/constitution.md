# Squirrelbase Constitution

## Core Principles

### I. Clear change records

Commit messages, pull request titles, and pull request descriptions MUST be clear, concise, and relevant.

Clear means a reader can tell what changed, and why, without opening unrelated files. Concise means the text contains only that information. Relevant means the text describes the change in that commit or pull request, and no other work.

Rationale: Reviewers and later readers use these texts to find a change. Vague or padded text hides it.

### II. Prefixed branch names

A branch that carries a change MUST use a prefix pattern: `<prefix>/<short-name>`.

The prefix MUST be one word that names the kind of change. `feature/`, `patch/`, and `refactor/` are the standard prefixes. Another prefix is allowed only when it names the kind of change the same way.

The short name MUST state the change. Use lowercase words separated by hyphens.

`main` is the integration branch. It does not use a prefix.

Rationale: The prefix tells a reader what kind of work the branch holds before they open it.

### III. Flowbite Svelte

The interface MUST use Flowbite Svelte (`flowbite-svelte`) and Tailwind CSS.

A control that Flowbite Svelte already provides MUST come from that package. A custom control is allowed only when Flowbite Svelte has no component for that job, and that control MUST be styled with Tailwind utilities.

The page editor is the exception. It MUST use TipTap, including TipTap's markdown support, because Flowbite's editor cannot edit markdown. TipTap is the only added component library this principle allows. The editor MUST keep one draft across markdown and rich text.

Authors MUST be able to upload images and embed those images in a page.

Rationale: Flowbite Svelte keeps ordinary controls consistent. Its editor stores HTML and does not provide a markdown mode, so the page editor cannot come from that plugin.

### IV. Local development records

Details about how a developer runs Squirrelbase on their own machine MUST be added to `.cursor/rules/local-development.mdc`.

That file MUST set `alwaysApply: false`. It is not an always-on rule.

Those details MUST NOT be added to a feature specification or to this constitution. This constitution names the file. It does not name local tools, containers, or endpoints.

Rationale: Local setup changes without changing the product. A rule that is not always applied keeps those details available for local work and out of the specification.

## Commit messages

A commit subject MUST name the change. When the subject does not already say why, the body MUST say why.

A commit message MUST cover only the files in that commit. It MUST NOT use a subject that only says "update", "fix", "wip", or "changes". It MUST NOT list unrelated work, and it MUST NOT repeat the diff line by line.

## Pull requests

A pull request title MUST name the change, in the same way a commit subject does.

A pull request description MUST state what changed and why. It MUST NOT include unrelated plans, unused options, or commentary that does not help the reviewer decide.

The head branch MUST follow the prefixed branch-name rule.

## Branch names

Examples that pass: `feature/add-space-groups`, `patch/fix-page-conflict`, `refactor/extract-access-check`.

Examples that fail: `001-wiki-app`, `fix-login`, `feature/wip`, `Feature/Add_Groups`.

## Interface

Visible controls, including buttons, inputs, navigation, and dialogs, come from `flowbite-svelte` when that package has the control. Layout and color use Tailwind utilities. The page editor comes from TipTap. A pull request that adds another UI component package fails this principle.

## Uploads

An uploaded image MUST be sent to an S3 bucket. The secret for that bucket MUST be read from an environment variable. The secret MUST NOT be written into source, committed, or logged.

## Local development

Further notes about local databases, local object storage, local endpoints, and local-only tools go in `.cursor/rules/local-development.mdc`. The file's front matter sets `alwaysApply: false`. A pull request that puts those notes in a feature specification fails this principle.

## Governance

This constitution is the rule for commit messages, pull request titles, pull request descriptions, branch names, the interface, uploads, and local development records in this repository. A tool default or a local habit does not override it.

An amendment edits this file and bumps the version:

- MAJOR: remove or redefine a principle.
- MINOR: add a principle or a new rule.
- PATCH: clarify wording without changing the rule.

Reviewers reject a commit, branch, or pull request that breaks these principles. The pull request that amends this file MUST state the version bump in its description.

**Version**: 2.1.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-02
