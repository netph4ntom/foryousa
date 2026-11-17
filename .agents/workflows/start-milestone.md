---
description: Begin a milestone safely. Read the PRD, confirm scope, produce a plan, and wait for approval before writing code.
---

# /start-milestone

Use this at the beginning of every milestone session. The user will tell you the milestone number (0 to 5). If they did not, ask.

## Step 1: Load context (read only, no code yet)

1. Read `AGENTS.md` fully.
2. Read `docs/PRD.md`, focusing on:
   - Section 3 (the screens in this milestone),
   - Section 5 (design requirements),
   - Section 14 (acceptance criteria),
   - Section 15 (the prompt for this milestone).
3. Read `.agents/rules/design-and-ux.md` and `.agents/rules/supabase-security.md`.
4. Read `src/content.js` and `src/config.js` if they exist.
5. Inspect the current repo state: `git status`, `git branch --show-current`, and a directory listing of `src/` and `public/`.

## Step 2: Confirm the starting point

- If the working tree is dirty, tell the user and ask whether to commit or stash first.
- Create or switch to the branch `milestone/<N>-<short-name>` (for example `milestone/2-core-interaction`). Ask before doing so if the user has not allowed git actions.
- List which assets from PRD section 12 are needed for this milestone and which are missing. Missing assets get simple placeholders (same filename and aspect ratio), clearly marked, never fake final art.

## Step 3: Produce the plan

Write a plan in this format and **stop for approval**:

```
## Plan: Milestone <N> <name>

### Scope (from the PRD)
- ...

### Out of scope (will NOT be touched)
- ...

### Files to create or change
- path: purpose

### Approach
1. ...
2. ...

### Risks and assumptions
- ...

### Decisions I need from you
- ... (with my recommended default for each)

### How I will verify
- (refer to /check-milestone Step 3 for this milestone)
```

Do not write or modify any file other than the plan itself until the user approves.

## Step 4: Execute after approval

- Implement in small steps, committing after each coherent unit (`feat:`, `style:`, etc.).
- Follow the hard rules in `AGENTS.md` sections 8 and 14.
- If you discover the PRD is wrong or ambiguous, stop and ask. Do not silently change behavior.

## Step 5: Finish

- Run `/check-milestone`.
- Deliver the report and stop. Do not start the next milestone.
