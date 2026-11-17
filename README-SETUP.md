# Setup cheat sheet

1. Create the project folder, copy these files into the root, run `git init`.
2. Export the PRD v1.1 Doc as Markdown and save it as `docs/PRD.md`.
3. Fill `src/content.js` (created in Milestone 0/1) with real names, photos, captions and messages.
4. Create a Supabase project, run the SQL from PRD section 8 yourself, copy URL + publishable key to `.env.local` (see `.env.example`).
5. In Antigravity open the folder, then start with: `/start-milestone` -> "Milestone 1".
6. After each milestone: review, test on your phone, commit, then start the next one.

Folder meaning:
- AGENTS.md                      standing instructions (read by the agent every session)
- .agents/rules/                 detailed rules (design/UX, Supabase/security)
- .agents/workflows/             slash commands: /start-milestone, /check-milestone
- .agents/skills/                on-demand skills: supabase-rls-check, hidden-cat-hotspot

Note: if your Antigravity version expects a different folder name (for example `.agent/`), rename `.agents/` accordingly. Check the docs for your installed version.

Content to fill (search "TODO(owner)" in src/):
- src/config.js: recipientName, senderName, game.target (measure with ?debug=hotspot), music on/off
- src/content.js: scrapbook photos + captions + notes, closing message, finale message, Curiosity question (adapt to your relationship)
- public/: photos/*.webp, rooms/room.webp, cats/*, gift/*, audio/bgm.mp3, og-image.png
