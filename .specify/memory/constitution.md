<!--
Sync Impact Report
- Version change: 1.1.0 → 1.2.0
- Modified principles: none renamed. Governance now covers the interface as well as change records and branch names.
- Added sections: III. Flowbite Svelte; Interface
- Removed sections: none
- Follow-up TODOs: none
-->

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

A control that Flowbite Svelte already provides MUST come from that package. A custom control is allowed only when Flowbite Svelte has no component for that job, and that control MUST be styled with Tailwind utilities. The project MUST NOT add a second component library.

Rationale: One component set keeps the interface consistent. Flowbite Svelte is the official Svelte library for Flowbite. Its current release targets Svelte 5 and Tailwind CSS 4.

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

Visible controls, including buttons, inputs, navigation, and dialogs, come from `flowbite-svelte` when that package has the control. Layout and color use Tailwind utilities. A pull request that adds another UI component package fails this principle.

## Governance

This constitution is the rule for commit messages, pull request titles, pull request descriptions, branch names, and the interface in this repository. A tool default or a local habit does not override it.

An amendment edits this file and bumps the version:

- MAJOR: remove or redefine a principle.
- MINOR: add a principle or a new rule.
- PATCH: clarify wording without changing the rule.

Reviewers reject a commit, branch, or pull request that breaks these principles. The pull request that amends this file MUST state the version bump in its description.

**Version**: 1.2.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-02
