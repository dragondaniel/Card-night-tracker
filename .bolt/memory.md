# Project memory

## Product intent & audience

- Card-game score tracking app (Big 2 + Poker), built as an Expo/React Native app alongside a web version under `src/`.
- Users record rounds, track per-player results, and view settlements (who pays whom, winners/losers summaries).

## Brand personality & voice

- Not yet established from interactions.

## Visual design & UX direction

- Big 2 screen has three views: game list, new-game form, game detail; main screen file acts as a small router switching between them.
- Shared UI patterns: red error banner, "Add Player" modal/popup (reusable components shared by Big 2 and Poker screens).

## Decisions, constraints & rationale

- Framework: Vite/React with an Expo app; `@/` path alias configured for the Expo app.
- Codebase had two near-identical logic sets (web under `src/`, Expo app); Expo versions were monolithic and were refactored.
- Big 2 monolith (1,588 lines) split into: state file (game logic: loading, saving rounds, settlements data), three per-view files, shared style file, slim entry point.
- Poker screen (836 lines): settlement section and its styles extracted into their own file.
- Shared components (error banner, Add Player modal) extracted to remove duplication between screens.
- Refactors verified with typecheck and clean build; behavior/appearance intentionally unchanged.
- Database: Supabase; connection configured via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment variables (kept out of version control; set them in hosting provider settings when self-hosting).
- Web build outputs a static `dist` folder, suitable for any static host (Netlify, Cloudflare Pages, own server).
- User wants to self-host; GitHub sync is done via Bolt's GitHub integration (user-side account connection), not from within the project.

## Open questions & assumptions

- A "Failed to fetch" error appeared in the Big 2 screen, suggesting database connectivity issues in the preview; unresolved and worth investigating.
- Relationship/sync between web version (`src/`) and Expo app logic not yet clarified (duplication may still exist there).
- Target hosting provider for self-hosting not yet chosen; user may want deployment config help later.