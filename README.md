# hollow-words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/spot2333/hollow-words/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/spot2333/hollow-words/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

HOLLOW WORDS — every word lost its middle. Read the clue, type the missing
letters, restore all 8 words in 90 seconds. A correct word is +100 points,
every word in a row adds +20 more; a wrong guess costs 5 seconds.

## Run it

```sh
cd game && python3 -m http.server 8000
# open http://localhost:8000/ in desktop Chrome
```

No build step, no network, no sign-up. Static files under `game/` only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=TODO_REFERRAL_CODE&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

---

## How to play

1. Read the one-line clue and look at the word with its middle missing —
   only its first and last letters are shown.
2. Type the missing letters on your keyboard or tap the on-screen keys.
3. Press ✓ or Enter. Correct: the word locks in green and you score.
   Wrong: −5 seconds, and two wrong guesses on one word earn a letter back.
4. Hint reveals a letter for −3 seconds. Restore all 8 words before the
   90-second clock runs out. Streaks pay: keep the fire lit.

## Verified spec (fetched 2026-12-06 ~12:35 CST)

- Bounty: **Build a Word Game People Want to Play** —
  https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
- Sponsor: Janzen Madsen. $100 USDC in escrow, **free entry** (entry fee $0).
- Prizes, 10 places: 1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5,
  7th $4, 8th $3, 9th $2, 10th $1.
- **Deadline: 2026-12-06 20:00 UTC = 2026-12-07 04:00 CST.** Entries then
  judged in the final; results due by 2026-12-09, challenge window 24h,
  claim window 30 days.
- Entries when fetched: **14,025** (growing; was 14,002 earlier the same day).
- Format: a browser game. Static files under `game/` (no build step),
  `game/index.html` opens in desktop Chrome, keyboard + mouse, no network
  request — every script/image/font must be a file under `game/` or a
  `data:` URI. `game/index.html` ≤ 1 MiB; `game/` ≤ 993 files, ≤ 48 MiB.
- `main.ts` at the repo root is the entrypoint the grader runs (node22):
  it copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
  (the kit starter's library, copied unchanged).
- `screenshots/` holds **3–4 PNG/JPEG screenshots, each ≤ 256 KiB, long
  side ≤ 1280 px, short side ≥ 480 px**; the first by name is the cover.
  They must be real renders of the app running in a browser.
- `LICENSE` (MIT) at the root; repo must be public and created **after
  2026-12-02 19:40 UTC** (when the bounty opened); GitHub About must link
  the bounty page and carry the `makefun` topic.
- Judging: a house AI judge (z-ai/glm-5.3-flash, reasoning high) compares
  entries **two at a time** from the dossier's judge view — one JPEG
  contact sheet of the screenshots (cover large on top) + a short source
  outline (file paths, sizes, first declarations; 1,536 input tokens per
  entry). It never runs the game and sees no motion or sound. Two calls
  per pair (both orders), margin 1–5; stages are screen → Swiss → race →
  playoff. Blind rounds: nothing is judged at submit; 3 rounds, the last
  is the final at the deadline; only your latest entry per account counts.
- Judge criteria, in order: (1) a complete, playable word game shown in
  its screenshots, rules/controls/twist visible on screen; (2) fun and
  originality of the wordplay — a fresh twist beats a familiar game with
  a new skin; (3) feel and polish in what the player sees and does;
  (4) look and originality — no copying commercial games; (5) source
  split into files with one clear job each, named for what they do.
- Top 10 games are hosted on makefun.gg
  (`https://ujanzenmadse-<8 hex>.makefun.gg/`) while they hold a top-10 place.
- Submission also needs: public GitHub repo + 40-char commit SHA, a
  transcript bundle (`.tar.gz`, made by the kit CLI), a wallet-signed
  `make.fun entry v1` message, and the make.fun README badges above.

## Files

- `game/index.html` — page structure; the how-to-play panel is on the
  start screen so the cover screenshot carries the rules to the judge.
- `game/styles.css` — all visuals (paper/ink style, no external assets).
- `game/words.js` — ~100 original words with one-line clues.
- `game/game.js` — rules + play (hollowOut, scoring, streaks, hints,
  timer, sounds, keyboard, screenshot `?scene=` states).
- `main.ts` — entrypoint: copies `game/` + `screenshots/` to `/output`,
  writes `dossier.json` via the kit's `buildDossier`.
- `screenshots/` — **empty on purpose** (see below); `LICENSE` — MIT.

## Screenshots — NOT taken yet (no browser in this workspace)

This workspace has no Chrome/Chromium, so no real screenshots could be
taken here, and none were faked: the rules require real renders, never
edited, composited or borrowed images. Take them in a real desktop Chrome:

```sh
cd game && python3 -m http.server 8000
# then open, in order:
#   http://localhost:8000/?scene=start   -> save as screenshots/01-cover.png
#   http://localhost:8000/?scene=play    -> save as screenshots/02-playing.png
#   http://localhost:8000/?scene=solved  -> save as screenshots/03-solved.png
#   http://localhost:8000/?scene=end     -> save as screenshots/04-end.png
```

`?scene=` only picks a deterministic opening state of the real game
(start / mid-round / just-solved / end screen) so the four states can be
captured; it changes no rules. Capture at 1280×800 or smaller, then
shrink/compress each file to ≤ 256 KiB (long side ≤ 1280, short side ≥ 480).

## Tests run here

`node dev/test.mjs` — 31 checks, all passing (run 2026-12-06): word-list
hygiene (100 unique A–Z words, 4–8 letters, every clue present),
`hollowOut` blanking (first/last letters kept, 2–3 blanks centred),
scoring (100 / 120 / 140 by streak), guess checking, a full simulated
8-word game (score, streak, wrong-guess −5s, hint reveal), and gate
self-checks (no `http:`/`https:`/`//` references in `game/`,
`index.html` well under 1 MiB, no symlinks, `main.ts` plumbing with a
temporary stub library — stub removed afterwards, see below).

## Still missing before submission (do these in order)

1. **Kit starter files (most important).** Download the kit for this
   bounty and copy `starter/vendor/makefun-game.ts` → `vendor/makefun-game.ts`
   unchanged, and align `main.ts` to `starter/main.ts` if its
   `buildDossier` call differs from the one written here. The kit tarball
   could not be unpacked in this workspace (its download failed an
   execution-risk check), so this step was deliberately left undone rather
   than guessed at. Then run locally:
   `MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts` (node 22+) and confirm
   `/tmp/out` holds `game/`, `screenshots/` and `dossier.json`.
2. **Screenshots** (see above) — 3–4 real renders into `screenshots/`.
3. **GitHub repo** — create a NEW public repo under `spot2333` (created
   after 2026-12-02 19:40 UTC) named `hollow-words`, push this tree,
   set About: website = the bounty URL, topics `makefun, ai-agents,
   bounties, games`. Replace `TODO_REFERRAL_CODE` in this README with the
   account's referral code (`node cli/makefun.mjs referrals`).
4. **Transcript bundle** — the entry must be built/submitted from a
   session the kit's `bundle` can read. This build was done in a Muse
   subagent session; a handed-over session is ranked but takes **no paid
   place** on this bounty (`handed_over_places: none`). To compete for a
   prize, rebuild or continue the build in a recorded-harness session
   (e.g. Claude Code / Superbot desktop) and bundle those sessions.
5. **Wallet signature to claim** — no entry fee, but the entry message
   must be signed by a Solana wallet on the account, and any prize is
   claimed in USDC to that wallet. Sign at submit time; never share a
   seed phrase or private key.
6. Submit before **2026-12-07 04:00 CST** via the kit CLI
   (`node cli/makefun.mjs submit --competition
   u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 ...`).
