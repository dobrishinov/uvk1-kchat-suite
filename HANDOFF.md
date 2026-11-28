# KChat suite - hand-off (release 6)

## Release 6 at a glance (read this first)

**KChat 3.4, KLink 2.3, KRelay 1.4**, with the bench **v28** (v26 brought the real stack depth; v27 moved the top
bar's buttons and made the bar fit a phone's width; v28 puts the date and time in saved files' names). It came from a final check of release 5
(the whole code read, targeted simulations, one fault the user saw on a radio). The sections further
down were written for release 5: where they disagree with this one, this one is right.

| App | Code (of 4096) | Assets (of 3840) | Stack left, opened from the Apps menu on a radio |
|---|---|---|---|
| KChat 3.4 | 4092 | 3839 | 364 bytes |
| KLink 2.3 | 3876 | 3830 | 644 bytes |
| KRelay 1.4 | 3440 | 3370 | 772 bytes |

**The stack is the lesson of this release.** An app runs on the firmware's stack (0x20002cec to
0x20004000, 4884 bytes), and the firmware has used 792 bytes of it when it calls an app from the Apps
menu (664 at the power-on resume): main 280, the key handlers, APP_MenuOpen 248, APP_LaunchOverlay 136
(read off the firmware build's disassembly). The bench started apps on an empty stack up to v25, so its
"stack free" was 0.7-0.8 KiB too high. KChat 3.0-3.3 ran 284-316 bytes over from the menu and overwrote
`gAssetsDelta` (fw_assets.c: where the firmware finds its fonts, icons, texts): squares until a restart.
From the resume it ran 188 bytes over, into `previousHash` (k5viewer.c) only - which is why the user saw
"fine after power-on, broken from the menu". Keep 240 bytes: the firmware's interrupts (USB up to 176)
and the functions the bench stands in for are not counted. The bench v26 starts apps 792 bytes down
(`ENTRY_DEPTH` in emu.js; `env.stackDepth` to change it) and stops one that goes over.

**What changed in the apps** (each app's CHANGELOG.md has the reasons and the numbers):
- KChat: 20 messages of history; ONE no longer cancels a waiting ACK at a garbled frame; no frames taken
  without a callsign; message numbers reserved 16 at a time; the callsign saved at once, no space, MENU
  on an empty field stays, history hidden with `SET CALLSIGN`, back to SETTINGS; 8 names for ALL's count;
  `ABC`/`abc`/`123` for the long words, `_` for SPACE.
- KLink 2.3: a blinking `PINGING` capsule in the bottom row while it pings; the end of a transmission as
  KChat's (PA register, then the modem reset); F gives PING ALL / OPEN / SETTINGS (PING one from the detail page); screens as library + two parts; no follow-ups to a station silent for three rounds (bits 1-2 of
  `st_t.via`, macro SILENT); no PONG without a callsign; KChat's callsign keys; ages in hours.
- KRelay: the counts in three capsules under the list of the last relayed, past 999 as 1K-65K; SCREEN values ON RELAY / KEYS ONLY
  (the app cannot switch the backlight off: the radio's own backlight time decides); `tx_state` before every copy; screens as library + two parts; OFF without a callsign; STATIONS
  opens at the top, [EXIT] BACK right; the main screen's head as KLink's.
- All: the callsign field behaves the same (keys 0: `@#~0`, 1: `.,?!/-1`, no space; MENU applies, EXIT
  leaves; then SETTINGS).

**State addresses** (tests read the apps' memory): tools/ci.sh takes them from the builds
(GADDR = KChat's G, KLG = KLink's, KRG = KRelay's). In release 6: 0x20001274, 0x20001158, 0x20000fe8.
KChat: history 49 bytes a message at state+40 (pointer), HIST 20; id at +13, cfg.me at +76, line at +90.
KLink: stations at +200, 24 bytes each; line at +32. KRelay: line at +33.

**Tests:** `tools/ci.sh` (15: the 14 of release 5 with golden-3.4.json, and krelay/tests/test_release6.js
- one check for each finding: stack, TX lock, no callsign, the callsign's keys, saving, message numbers
past the journal, stations that have gone). Random keys on mixed groups: no fault. The matrix of 127
runs (krelay/tests/run_matrix.py; results in krelay/tests/results/matrix-release6.jsonl, release 5's beside
it): no fault; the manual's section 8 is filled from it.

**Measured in the bench, release 6** (4 minutes, each writes about every 2 minutes; delivered / shown
delivered / sendings a message / frames a message):
- ONE, no relay: 4 radios 100% / 100% / 1.03 / 2.2; 6: 100 / 100 / 1.06 / 2.8; 8: 100 / 100 / 1.11 / 3.8;
  10: 100 / 96 / 1.27 / 4.7. ALL, no relay, 6: 100 / 100 / 1.17 / 5.5.
- Two sides through a relay, ONE: 4: 93 / 100 / 1.19 / 4.9; 6: 93 / 95 / 1.16 / 4.9; 8: 88 / 95 / 1.40 / 6.0.
  ALL, 6: 85 / 91 / 2.00 / 10.4.
- A relay everyone hears, 6 radios: ONE 98 / 98 / 1.13 / 4.3; ALL 94 / 94 / 1.95 / 9.4 (no relay is
  better there: the manual says so).
- Two relays (SLOT 1 + 2) over the same two sides, ONE, 6 radios, release 5: 92 / 89 / 1.49 / 7.3 against
  95 / 95 / 1.22 / 4.9 with one; both on one slot: 49 / 28.

**TODO - when there is room in KChat (it is full: 4 bytes of code, 1 of assets):**
1. A TX offset on the VFO: no app notices it (the radio hears the net and transmits elsewhere). The check
   (`tx_freq() != rx_freq()` before transmitting) costs 20 bytes in KChat; wanted in all three at once.
2. KChat's hint for key 0 lists `_` in the callsign too (never chosen): hiding it costs 16 bytes of assets.
3. KChat forgetting a heard station after 5 minutes (ALL waits its whole window for one that has gone, and
   asks twice through a relay): 72 bytes of code.
4. A queue of two or three waiting answers (ALL's count is short when someone else writes within 13 s):
   60-100 bytes by estimate.
5. Where KChat's bytes can come from: the text `SET CALLSIGN` (13 bytes of assets; `CALLSIGN?` from the
   hint's own text needs none); the API and state pointers in one object for the screens, as KLink and
   KRelay now have (blob_common.h there) - not yet done in KChat; the unused `cfg.last`.
6. Still open from before: store-and-forward in KRelay; 32 PONG slots; KLink repeating a PING ALL that
   found new stations.
7. Found in the final check, small, not fixed:
   - With two relays the message view (and KLink's detail) names the relay heard last, not the one that
     carried that message (KChat keeps one relay name; one a message would cost 6 bytes x 20 of stack and code).
   - KLink may end its wait one station early when a PONG is heard both directly and as a relay's copy
     (`++g.got` counts frames, not stations): seen in the code only, not simulated. A follow-up PING is
     then sent to a station whose PONG is still on its way.
   - KChat: if the whole history (20 messages) arrives while our message still waits, the report may be
     written to another message (`wait_ix` is not moved below 0). Practically out of reach: 20 messages
     in under a minute.

**To try on radios (nothing of release 3-6 has been, except the fault above):**
1. KChat opened from the Apps menu: icons and texts stay (the fault of 3.x), also after many messages.
2. ONE with 4-6 radios: fewer second sendings than before; watch for an extra ACK now and then.
3. A switch-off with KChat open after 30+ messages (a battery swap): the next messages arrive as new.
4. A relay on a high spot with two sides; a relay everyone hears (expect worse than none); two relays.
5. A VFO with a CTCSS / DCS tone, and one with a TX offset (expect: not delivered, no warning).
6. KLink and KRelay with K5Viewer connected (the buffer the old versions ran into).

---

## The release-5 hand-off (as it was)

Everything needed to go on with this work in a new session. Start a new session by uploading
`kchat-suite-release-5.zip` (or clone github.com/dobrishinov/uvk1-kchat-suite and
github.com/dobrishinov/uvk1-app-bench) and asking Claude to read this file first.

## The person and the way of working

- Georgi Dobrishinov, Plovdiv (Bulgaria), licensed radio amateur, Salesforce developer.
- Talk in **Bulgarian**, plain language, tables where they help. Code, product text and docs in
  **English**.
- Deliverables are versioned files (`name-vN.html` plus a zip of the split sources for web
  pages; `.app` plus a source zip for apps). Version numbers are plain decimals (1.9, 2.0, ...).
- He wants pictures (mock-ups or bench screenshots) **before** a UI change is built, an
  analysis first when he asks for one, and changes only after he agrees ("давай" = go).
- He tests on **six UV-K1 radios**. He reports what he sees; check it in the bench, find the
  cause, fix it, add a test that catches it.
- Memory is always at the limit: say what a change costs (bytes of code, assets, stack).

## What is in this release

| Item | Version | Where |
| --- | --- | --- |
| KChat - text chat between radios | 3.3 | `radio/KChat-3.3.app`, repository `kchat/` |
| KLink - the stations around, PING / PONG, the link both ways | 2.1 | `radio/KLink-2.1.app`, repository `klink/` |
| KRelay - a relay (one hop) for KChat and KLink | 1.3 | `radio/KRelay-1.3.app`, repository `krelay/` |
| The manual (EN, BG): screens, keys, settings, protocol, timings, nets of 2-10, strategies | | repository `docs/MANUAL.md`, `docs/MANUAL.bg.md` |
| GitHub repository of the apps (README per app with annotated pictures, CI) | | `github/uvk1-kchat-suite/` |
| GitHub repository of the bench (with its user guide EN / BG) | | `github/uvk1-app-bench/` |
| UV-K1 app bench (emulator) | v25 | `emulator/radio-emulator-v25.html` (+ zip of its sources) |
| Workspace (emulator, SDK, the three apps, Thermo, every test) | v27 | `workspace/uvk1-workspace-v27.zip` |
| F4HWN bug report (app refused unless padded to 4096) | | `f4hwn-bug/` |
| Screens of the apps | | `screens/` |

Release 1 (KChat 2.8, KLink 1.7) does not talk to releases 2-3: frames start `K3` (was `KC`).
Releases 2-5 talk to each other (same frames `K3`), but the fixes need all three apps of release 5.

KPing is retired: KLink replaces it (KChat 2.5+ marks WRONG BW at KPing's unmarked PINGs).

## Hardware, firmware, tools

- Quansheng UV-K1 (PY32F071 MCU, BK4819 RF IC; the UV-K5 V3 is the same platform).
- F4HWN custom firmware v7.0.0 Fusion, commit `11035b83`, App API level 4 (apps need 3).
- Apps are installed with UV Studio. Overlay limits: **code 4096 bytes, assets 3840 bytes**,
  config 16 bytes per app, the app runs in RAM from 0x20000280, its state lives in the stack.
- Build: `arm-none-eabi-gcc` 13.2 and Python 3: `./build.sh` in each app folder. The code is
  padded to 4096 bytes on purpose (see the bug report). A rebuild from the source zip gives a
  byte-identical `.app`.
- Tests: Node.js (the bench runs headless). In the workspace, `user-apps/<app>/tests/*.js`.

## The radio protocol (both apps)

Frame: **72 bytes** (36 words), 1200 baud FSK, ~0.57 s on air, the BK4819 modem driven exactly
as "SMS for fun" drives it (that is what works on real radios):

- the VFO's own filter (REG_43 untouched; the forced WIDE/NARROW setting was removed);
- 72-byte frames, because the chip's CRC flag (REG_0B bit 4) is right only for that length;
- 7-byte preamble; FIFO-almost-full and RX-finished interrupts only; full re-arm after each
  frame; the modem set up before `tx_set_params`;
- a frame that brings no FIFO words for **200 ms** is noise (a false sync): re-arm at once.

Layout: 0-1 `K3`; 2 type (low nibble) + flags; 3 message id; 4-9 from; 10-15 to (zeros =
everyone); 16-47 text (32); 48 relayed (1, set by KRelay); 49-54 the relay's callsign; the rest
zeros. Types: 1 TEXT, 2 ACK, 3 announce (older versions only), 4 PING,
5 PONG (16-17: battery % + 1, -dBm + 1). Flags: 0x10 every receiver answers (ALL), 0x20 no
answer, 0x40 sent with a 25 kHz filter (receivers compare with their own: `WRONG BW`), 0x80 on an
ACK / PONG: heard directly (F_DIRECT: a relay does not repeat it).

Timing: answer slots of **0.76 s**. ONE: 8 slots, window 7.4 s. ALL and PONGs: **16 slots**,
window 13.5 s. To one station: answered at once (~0.15 s), window 2.0 s (KChat) / 2.5 s (KLink).
Once a relayed frame has been heard, every wait is **3.5 s longer** (a relay in slot 1 or 2).

## KRelay 1.3 in short

- Relays every KChat / KLink frame it hears **directly**, once (one hop): sets byte 48 and its
  callsign (49-54); never relays a relayed frame (no loops between relays).
- `RELAY`: `SLOT 1` (pause 0.2-0.5 s) / `SLOT 2` (0.9-1.2 s) / `OFF`. Two relays in reach of the
  same stations need different slots (bench: 87% to the other side; both on SLOT 1: 17%). Three
  or more slots were not taken: every wait would grow (5 s instead of 3.5 s).
- Listen before talk (never over a frame coming in), a queue of 4, a frame that cannot go within
  3 s is dropped, SEEN memory 1.5 s (a sender's repeat is relayed again), TX LIMIT (OFF/20/40/60 %
  of a minute), MIN BATTERY (OFF/20/30/40 %, 5 % over to restart), LED, SCREEN (ON / AUTO OFF),
  receiver re-armed after 2 min quiet.
- 1.2: answers marked F_DIRECT are not repeated; a message or PING to one station waits 0.9 s
  more and is dropped when the addressee's answer is heard (release 2 on SLOT 1 lost most direct
  messages between neighbours: the copy covered the instant ACK).
- 1.3: DROPPED on the main screen (HEARD gone: the STATIONS page has the stations), three statistics
  and the dotted line in the settings, a blinking ((o)) before RELAY while relaying, EXIT without a
  callsign closes it.
- Memory: code 3368/4096, assets 3358/3840, stack ~690 bytes free.

## KChat 3.3 in short

- Delivery to everyone (`GROUP DELIVERY`): `ONE` (one ACK is enough; others stay quiet when they
  hear one), `ALL` (everyone answers in 16 slots; the sender counts and names up to 4), `OFF` (no
  answers, 1-3 repeats). Up to 3 tries. A message to one station is always acknowledged, at once.
- **Early stop** (ALL): the wait ends once every station heard in the chat before sending has
  answered; later ACKs are still counted until the next message. The heard list starts empty at
  each start and holds chat frames only (KLink radios are left out).
- **Relay:** a relayed frame heard -> waits +3.5 s (the first one heard also lengthens the wait
  going on); a relayed copy of a message had directly gets no second ACK (one heard only through
  the relay is answered again on a repeat); an ACK is counted once per station; ALL through a
  relay asks **once** more when a station heard before has not answered; `R` on a received row,
  `RECEIVED / DELIVERED VIA <relay>` in the view.
- **RESEND** (view of one of ours: its text and TO: back in the edit line) replaced S1/S2;
  **CLEAR CHAT** (last setting) replaced ANNOUNCE AT START.
- Message numbers go on from the last session (saved), so a restart never reuses a number.
- Status line: frequency left; `MESSAGE` / `WAIT n` / `WRONG BW` 2 px left of wherever the
  battery begins; on every screen.
- Settings (6): CALLSIGN, GROUP DELIVERY, REPEATS (DISABLED unless OFF), SOUND, LED, CLEAR CHAT;
  statistics GOOD FRAMES / CRC ERRORS / NEVER ENDED. Settings format version 2 (2.8's are kept).
- 3.1: the first ACK to a message heard directly, and a PONG to a PING to everyone heard
  directly, carry F_DIRECT; OFF's repeats 4.7 s apart once a relay is heard. Room found by
  rewriting (boot callsign copy, WRONG BW, the first relay wait, the selection when the oldest
  message drops: the oldest open -> the view closes, nothing selected).
- 3.2: the relay is forgotten 5 minutes after the last relayed frame (a countdown on the 5 s
  battery tick; 3.1 kept it until a restart: ALL still waited 17 s and asked twice). Built with
  -fno-reorder-blocks for the room.
- 3.3: EXIT without a callsign (first start) closes KChat; the unused settings value and type 3's
  name cleaned out.
- Memory: code **4092/4096 (4 free)**, assets **3835/3840 (5 free)**, stack ~475 bytes free.
- RAM addresses for tests: G 0x20001274, the relay countdown at state +27.
  The screens are code blobs in the assets, relocated into the stack at run time; compiler flags
  searched for size; the packed text tables share their ends (sorted, so builds are
  reproducible). **Any new feature needs something taken out.**
- Golden runs (`tests/golden.js`, fixed timing): `golden-3.4.json` (3.0 up to release 5) - every frame and screen of 14
  scenarios; for clean-ups that must change nothing.

## KLink 2.1 in short

- List of up to 12 stations (3 pages of 4, arrows): station, how long ago, battery, ↑ from me
  (from its PONG), ↓ to me (how we hear it); no value: a dash in the middle of the column.
- `[F]` turns the action round (PING ALL / PING <station> / OPEN / SETTINGS), `[M] OK` does it.
- Rounds with **follow-ups** (each station that did not answer is asked once more on its own).
- AUTO PING (15 s - 5 min, off at every start): 0-4 s random extra; waits for the answers to
  another KLink's PING to everyone.
- Relay: waits +3.5 s once a relay is heard; a station heard only through the relay keeps no ↓
  (the signal would be the relay's): its detail shows `VIA <relay> <-dBm>` on the ↓ row, right.
- Settings (6): CALLSIGN, AUTO PING, ANSWER PINGS, LED, ORDER (LAST / FIRST HEARD), CLEAR LIST.
- 1.9: a PONG to a PING to everyone heard directly carries F_DIRECT (a follow-up's PONG not).
- 2.0: the relay forgotten 5 minutes after the last relayed frame.
- 2.1: a dash for an unknown battery; EXIT without a callsign closes KLink.
- Memory: code 3704/4096, assets **3834/3840**, stack ~715 bytes free.
- RAM for tests: G 0x200010f0 (it moves when the code grows: `arm-none-eabi-nm klink.elf`), station table at state +200 (24 bytes each; sent at 13, answered
  at 14), the relay call at +88.

## Bench results of releases 3-4 (models - the radios decide)

Release 4 = release 3 + the relay forgotten after 5 minutes (test_forget.js); the numbers below
were measured again on release 4 where marked by the tests (to one station, small group, two
relays, AUTO PING scenario): the same.

| Case | Release 2 | Release 3-4 |
| --- | --- | --- |
| No relay | - | the same as 3.0 (golden runs) |
| Message / PING to one, neighbours + relay on SLOT 1 | 2/6, 2.7 tries, 3 copies | 6/6, 1 try, no copy |
| Message to one, one-way link (A does not hear X) | 2/6 | 6/6 (2 tries) |
| 4 stations (2 a side), relay, every ~60 s | ONE 88 %, ALL 77 % | ONE 92 %, ALL 87 % |
| 10 stations, relay, every ~3 min | ONE 85 %, ALL 66 % | ONE 83 %, ALL 69 %, OFF x3 90 % |
| 10 stations, relay, every ~60 s | ONE 65 %, ALL 49 % | ONE 63 %, ALL 61 % |
| 8 stations, two relays SLOT 1 + 2 | ONE 87 %, ALL 71 % | ONE 87 %, ALL 79 % (same slot: 14 %) |
| KLink AUTO PING 30 s among 7 chatting, relay | answered 65 % / 50 % | 95 % / 72 % (near / far) |
| OFF x3, 4 stations, relay, ~60 s / ~20 s | 82 % / 67 % | 84 % / 73 % |
| Random keys, groups of 5-7 with relays, KLinks, noise | no fault | no fault |

Which setting for which net: `NETWORK-GUIDE.md`.

## UI conventions (keep them)

Status line: a capsule on the left (frequency, title or callsign), the word capsules 2 px left of
the battery. Key row (y 49): `[F] action [M] OK` / `[MENU] SELECT ... [EXIT] BACK`, a dotted line
above it. Settings: rows with values at the right, the last two scroll the statistics in, a
dotted line, statistics in capsules, a dotted line. Hint words in capitals (the radio's tiny
font has no lower case). Edit line: `ABC` box, `[M] ...` hint, `n/32` (or `n/6`) at the right
edge, the text on the bottom line; multi-tap with the key's letters shown.

## What was learned on real radios

- 48-byte frames with the chip's CRC flag: nothing received (the flag is only right for 72).
- REG_43 written by `tx_set_params` (25 kHz) while receiving narrow: frames distorted.
- 1.4 (driven as SMS for fun): 13/13 delivered. 2.x ran on six radios. Release 2 (relay) is
  bench-tested only.
- The speaker amplifier needs ~60 ms after the audio path is switched on, or short tones are not
  heard.
- An app whose code is 4008 bytes is refused ("REINSTALL APP"); padded to 4096 it starts -
  reported in `f4hwn-bug/` (cause in the loader not known).
- Seen once on a radio, never reproduced: an out-of-range fetch `0x4c325454` (fixed by a stack
  change in 0.93; cause unconfirmed).

## Release 5 and the GitHub repositories

- `uvk1-kchat-suite` (github.com/dobrishinov): `kchat/`, `klink/`, `krelay/` (source, build.sh,
  README = the user's page with annotated pictures, NOTES = the developer's notes, CHANGELOG, docs/,
  tests/), `docs/MANUAL.md` + `MANUAL.bg.md` (the full manual), `tools/ci.sh` (the key tests; the
  GitHub workflow builds the three and runs it against the bench), LICENSE (Apache 2.0), NOTICE.
- `uvk1-app-bench`: the emulator (web/, dist/radio-emulator-v25.html, tests/, tools/, docs/ with
  ARCHITECTURE, TESTING, HANDOFF, CHANGELOG, USER-GUIDE.md + USER-GUIDE.bg.md).
- The annotated pictures are made from bench screens: `tools/doc/capture.js` (every screen, as LCD
  frames) and `tools/doc/annotate.py` + `make_pics.py` (labels outside the screen with lines). When a
  screen changes, run them again.
- The tests find the bench in `WEB=...`, else `../uvk1-app-bench/web` next to the repository, else
  the workspace's `emulator/web`.
- The bench gives a blank boot callsign only for `' '` (an empty one becomes F4HWN): test_nocall
  uses `' '`.

## Open items

1. **F4HWN bug report:** fill in the UV Studio version in `f4hwn-bug/BUG-REPORT.md` and file it
   (with both `.app` files) at the F4HWN repository's issues.
2. **On the radios** with this release: KLink's follow-ups and AUTO PING, ORDER / ANSWER PINGS,
   the 100% battery status line, ALL with 4-6 stations, the noise re-arm (watch NEVER ENDED and
   CRC ERRORS in the statistics), battery time with the receiver always on.
3. **On the radios** with release 5: KRelay on a high spot with KChat 3.3 / KLink 2.1 on both
   sides (direct messages, ONE, ALL, OFF, VIA, R), two relays on SLOT 1 / SLOT 2, the relay
   switched off (forgotten after 5 min), a station that leaves and comes back.
4. **KLink's first PING** with 6+ stations: tried and not taken - PONGs in 32 slots (KChat 0 bytes,
   KLink's window 25.7 s; first PING 8 radios 52 -> 80 %), and "a PING ALL that found new stations
   goes once more" (variant B, 81 -> 94 % without a relay, ~100 bytes). Both measured, ready to do.
5. **Store and forward in KRelay** (keep a message to a station that is away, deliver it when the
   station is heard): feasible in KRelay alone (~300 bytes RAM, ~300 code); the sender keeps `!`.
   Discussed, not started.
6. Ideas that need memory KChat does not have: a collected-ACK frame from the relay for ALL with many stations, more
   history. Others: an F4HWN request for a persistent per-app data area; a 2-answer queue in
   KLink; KLink showing the relay itself in the list.
7. Bench gaps: no firmware main screen / menus, no screen-saver animations, no BK4819
   CTCSS/DTMF registers, no K5Viewer, no K-plug. The bench's noise and collision models are
   models: real-radio numbers decide.
8. Older project items: Thermo 1.0 (`uvk1-thermo`): its README now names dobrishinov; test on a
   radio, GitHub repository and Releases.
9. The GitHub repositories are prepared as folders (`github/`); push them, create the Releases
   with the three `.app` files, and check the workflow runs (it checks out uvk1-app-bench).

## How to work on it

- Clone the two repositories side by side (`uvk1-kchat-suite/`, `uvk1-app-bench/`), or unzip
  `workspace/uvk1-workspace-v27.zip` (the workspace layout: `emulator/`, `user-apps/`). Apps are in `user-apps/kchat`, `user-apps/klink`
  and `user-apps/krelay`; the bench in `emulator/` (`dist/radio-emulator-v25.html` runs in a browser:
  install a `.app`, several radios share one air).
- Change, `./build.sh`, run the app's tests, look at bench screens (the tests write screens as
  JSON; `tests/png.py` draws them), then build the release files.
- Release checklist used here: every test passes; golden runs pass; the relay tests
  (`krelay/tests/test_direct.js`, `test_asym.js`, `test_off.js`, `test_forget.js`, `test_big.js`) run; fuzzing (random keys on every radio of mixed groups with
  relays, KLinks, noise and relaunches) shows no fault; stack free measured; the source zip
  rebuilds a byte-identical `.app`; CHANGELOG and README updated.
