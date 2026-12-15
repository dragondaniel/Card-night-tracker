# Project memory

## Product intent & audience

- Card-game score tracking app (Big 2 + Poker), built as an Expo/React Native app alongside a web version under `src/`.
- Users record rounds, track per-player results, and view settlements (who pays whom, winners/losers summaries).
- Key use case: continuing a game across devices — a shared link lets anyone (e.g. a friend on another device) resume where the game left off, since all state lives in the shared database.

## Brand personality & voice

- Not yet established from interactions.

## Visual design & UX direction

- Big 2 screen has three views: game list, new-game form, game detail; main screen file acts as a small router switching between them.
- Big 2 header now includes a share icon: opens native share sheet on phones, copies link on desktop.
- Shared UI patterns: red error banner, "Add Player" modal/popup (reusable components shared by Big 2 and Poker screens).

## Decisions, constraints & rationale

- Framework: Vite/React with an Expo app; `@/` path alias configured for the Expo app.
- Codebase had two near-identical logic sets (web under `src/`, Expo app); Expo versions were monolithic and were refactored.
- Big 2 monolith split into: state file (game logic: loading, saving rounds, settlements data), three per-view files, shared style file, slim entry point. Poker settlement section and styles extracted into their own file. Shared components (error banner, Add Player modal) extracted to remove duplication between screens.
- Refactors verified with typecheck and clean build; behavior/appearance intentionally unchanged.
- Database: Supabase; connection via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` env variables (kept out of version control; must be set in Cloudflare Pages settings).
- Hosting decision: user chose Cloudflare Pages (static `dist` build). GitHub sync handled by Bolt's GitHub integration; no manual commit step from within the project.
- Shareable game links implemented for Big 2 (web version only): share button in game header, direct route `/big2/<game-id>` reads the game id from the URL and loads that game via a `getBig2Game` Supabase helper (fetch single game by id); link-opening effect placed after `loadGameData` declaration to avoid reference-before-declaration.
- Cross-device continuation relies on the shared database, not device-local state, so nothing is trapped on one device.

## Open questions & assumptions

- Share-link flow (share sheet, direct route) implemented but not yet tested in a real browser/deployment; needs verification after deploy.
- A "Failed to fetch" error appeared in the Big 2 screen earlier, suggesting database connectivity issues in the preview; unresolved.
- Relationship/sync between web version (`src/`) and Expo app logic not yet clarified (duplication may still exist; share-link feature is web-only so far).
- User mentioned saving "an option in the user session" — intent not fully clarified; may relate to persisting app state/preferences per user session.