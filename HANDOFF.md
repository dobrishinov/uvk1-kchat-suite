# KChat suite - hand-off (release 6)

Everything needed to go on with this work, also in a new session: clone this repository and
github.com/dobrishinov/uvk1-app-bench side by side, and ask Claude to read this file first.
Earlier hand-offs are in the git history; each app's CHANGELOG.md has every version's reasons.

## The person and the way of working

- Georgi Dobrishinov (GitHub dobrishinov), Plovdiv, Bulgaria; licensed radio amateur; Salesforce developer.
- Talk in **Bulgarian**, plain language, tables where they help. Code, product text and docs in
  **English** (the manual also in Bulgarian).
- Deliverables are versioned files (`.app` files, zips of the repositories). Version numbers are plain
  decimals (3.4, 2.3, ...); a file that changed after a radio test gets a new number.
- Pictures (bench screenshots) **before** a UI change is built; an analysis first when he asks for one;
  changes only after he agrees ("давай" = go).
- He tests on **six UV-K1 radios** and reports what he sees: check it in the bench, find the cause, fix
  it, add a test that catches it.
- Memory is always at the limit: say what a change costs (bytes of code, assets, stack).

## What is published

| | Version | Where |
|---|---|---|
| KChat - text messages to everyone or to one station, with delivery reports | **3.4** | `kchat/`, Releases `KChat-3.4.app` |
| KLink - the stations around, PING / PONG, the link both ways | **2.3** | `klink/`, Releases `KLink-2.3.app` |
| KRelay - a relay (one hop) for KChat and KLink | **1.4** | `krelay/`, Releases `KRelay-1.4.app` |
| The manual (EN, BG): screens, keys, settings, protocol, timings, nets of 2-10, strategies | | `docs/MANUAL.md`, `docs/MANUAL.bg.md` |
| UV-K1 app bench (the emulator; separate repository) | **v28** | github.com/dobrishinov/uvk1-app-bench, online at dobrishinov.github.io/uvk1-app-bench |
| Thermo (separate repository, not part of the suite) | 1.1 | github.com/dobrishinov/uvk1-thermo |

All three apps of release 6 belong together. Releases 2-5 talk to them (the same `K3` frames), but
**KChat 3.0-3.3 must not be opened from the Apps menu** (stack overflow, below). Release 1 (KChat 2.8,
KLink 1.7, frames `KC`) does not talk to them. KPing is retired (KLink replaces it).

Release 6 has been tried on radios and behaves well; more trials come over time.

## Hardware, firmware, tools

- Quansheng UV-K1 (PY32F071 MCU, BK4819 RF IC); the UV-K5 V3 is the same platform.
- F4HWN custom firmware v7.0.0 Fusion (commit `11035b83`), App API level 4; the apps need level 3.
- Apps are installed with UV Studio. Overlay limits: **code 4096 bytes, assets 3840 bytes**, config
  16 bytes per app; the app runs in RAM from 0x20000280 and keeps its state in the stack.
- Build: `arm-none-eabi-gcc` 13.2 and Python 3: `./build.sh` in each app folder. The code is padded to
  4096 bytes on purpose (the F4HWN loader refused a 4008-byte app: below). A rebuild gives a
  byte-identical `.app`.
- Tests: Node.js; the bench runs headless (`tools/ci.sh`, and each app's `tests/`).

| App | Code (of 4096) | Assets (of 3840) | Stack left, opened from the Apps menu |
|---|---|---|---|
| KChat 3.4 | 4092 | 3839 | 364 bytes |
| KLink 2.3 | 3876 | 3830 | about 640 bytes |
| KRelay 1.4 | 3452 | 3449 | about 700 bytes |

## The stack (the lesson of release 6)

An app runs on the firmware's stack (0x20002cec to 0x20004000, 4884 bytes), and the firmware has used
**792 bytes** of it when it calls an app from the Apps menu (664 at the power-on resume): main 280, the
key handlers, APP_MenuOpen 248, APP_LaunchOverlay 136 (read off the firmware build's disassembly). Up to
v25 the bench started apps on an empty stack, so its "stack free" was 0.7-0.8 KiB too high. KChat 3.0-3.3
ran 284-316 bytes over from the menu and overwrote `gAssetsDelta` (where the firmware finds its fonts,
icons, texts): squares until a restart; from the resume it ran 188 bytes over, into a K5Viewer buffer
only - "fine after power-on, broken from the menu". **Keep 240 bytes free**: the firmware's interrupts
(USB up to 176) and the firmware functions the bench stands in for are not counted. The bench (v26+)
starts apps 792 bytes down (`ENTRY_DEPTH` in emu.js; `env.stackDepth` to change it) and stops one that
goes over. That is why KChat keeps 20 messages, and why KLink's and KRelay's screens load in two parts.

## The radio protocol (all three apps)

Frame: **72 bytes** (36 words), 1200 baud FSK, about 0.57 s on air; the BK4819 modem driven as
"SMS for fun" drives it (what works on real radios):

- the VFO's own filter (REG_43 untouched);
- 72-byte frames, because the chip's CRC flag (REG_0B bit 4) is right only for that length;
- 7-byte preamble; FIFO-almost-full and RX-finished interrupts only; a full re-arm after each frame;
  the modem set up before `tx_set_params`;
- a frame that brings no FIFO words for **200 ms** is noise (a false sync): re-arm at once;
- the end of a transmission (KChat, and KLink since 2.3): the interrupt flags cleared, 30 ms, the PA
  register (`REG_36`), then the modem reset as its own sequence; KRelay 1.4 still resets the modem first
  and writes the PA register last (the same steps).

Layout: 0-1 `K3`; 2 type (low nibble) + flags; 3 message id; 4-9 from; 10-15 to (zeros = everyone);
16-47 text (32); 48 relayed (1, set by KRelay); 49-54 the relay's callsign; the rest zeros. Types:
1 TEXT, 2 ACK, 3 announce (older versions only), 4 PING, 5 PONG (16-17: battery % + 1, -dBm + 1).
Flags: 0x10 every receiver answers (ALL), 0x20 no answer, 0x40 sent with a 25 kHz filter (receivers
compare with their own: `WRONG BW`), 0x80 on an ACK / PONG: heard directly (F_DIRECT: a relay does not
repeat it).

Timing: answer slots of **0.76 s**. ONE: 8 slots, window 7.4 s. ALL and PONGs: **16 slots**, window
13.5 s. To one station: answered at once (about 0.15 s), window 2.0 s (KChat) / 2.5 s (KLink). Once a
relayed frame has been heard, every wait is **3.5 s longer**; the relay is forgotten 5 minutes after the
last relayed frame. A radio with no callsign answers nothing.

## KChat 3.4 in short

- Delivery to everyone (`GROUP DELIVERY`): `ONE` (one ACK is enough; the others stay quiet when they
  hear a clean one - since 3.4 a garbled frame no longer silences them), `ALL` (everyone answers in 16
  slots; the sender counts up to 8 names and shows 4), `OFF` (no answers, 1-3 repeats). Up to 3 tries.
  A message to one station is always acknowledged, at once.
- **Early stop** (ALL): the wait ends once every station heard in the chat before sending has answered.
- **Relay:** a relayed frame heard -> waits +3.5 s; ALL through a relay asks once more when a station
  heard before has not answered; `R` on a received row, `RECEIVED / DELIVERED VIA <relay>` in the view.
- History: **20 messages** (4 pages of 5); RESEND in the view of one of ours; CLEAR CHAT in the settings.
- Message numbers are reserved 16 at a time (saved before the first of each 16 goes): a switch-off
  never brings back a used number.
- The callsign: asked with `SET CALLSIGN` on an empty screen (the history hidden), the keys as for a
  message but no space (key 0: `@ # ~ 0`), MENU applies and saves at once (an empty field stays), EXIT
  leaves it unchanged; then SETTINGS. At the first start EXIT closes KChat.
- After `*` the mode shows a moment as `ABC` / `abc` / `123`; the space in the key hint is `_`.
- Settings (6): CALLSIGN, GROUP DELIVERY, REPEATS (DISABLED unless OFF), SOUND, LED, CLEAR CHAT;
  statistics GOOD FRAMES / CRC ERRORS / NEVER ENDED.
- Code **4092/4096 (4 free)**, assets **3839/3840 (1 free)**: any new feature needs something taken out.
  The screens are code blobs in the assets (a library and three parts), relocated into the stack at run
  time; compiler flags searched for size.
- Golden runs (`tests/golden.js`, fixed timing): `golden-3.4.json`, every frame and screen of 14
  scenarios; for clean-ups that must change nothing.

## KLink 2.3 in short

- List of up to 12 stations (3 pages of 4, arrows): station, how long ago (`7S`, `2M`, `1H`), battery,
  ↑ from me (from its PONG), ↓ to me (how it is heard); no value: a dash.
- `F` turns the action round: PING ALL / OPEN / SETTINGS; `MENU` does it. A PING to one station: OPEN,
  then MENU on its detail page.
- While a PING goes out and its answers are awaited, a `PINGING` capsule blinks at the right of the
  bottom row (in the middle on a station's page); the keys keep working. `WAIT n` from the press.
- Rounds with **follow-ups** (each listed station that did not answer is asked once more on its own); a
  station silent for three rounds in a row is left out of them until it is heard again.
- AUTO PING (15 s - 5 min, off at every start): 0-4 s random extra; it waits for the answers to another
  KLink's PING to everyone.
- Relay: waits +3.5 s once a relay is heard; a station heard only through the relay keeps no ↓: its
  detail shows `VIA <relay> <-dBm>`.
- Settings (6): CALLSIGN, AUTO PING, ANSWER PINGS, LED, ORDER (LAST / FIRST HEARD), CLEAR LIST.
- Code 3876/4096, assets **3830/3840**. The screens: a library and two parts (list + detail; settings +
  callsign).

## KRelay 1.4 in short

- Relays every KChat / KLink frame it hears **directly**, once (one hop): sets byte 48 and its callsign
  (49-54); never relays a relayed frame. It asks the radio before every copy (`tx_state`): where the
  radio does not allow transmitting, the copy is dropped.
- `RELAY`: `SLOT 1` (pause 0.2-0.5 s) / `SLOT 2` (0.9-1.2 s) / `OFF`; `OFF` also until it has a
  callsign. Two relays in reach of the same stations need different slots.
- Listen before talk, a queue of 4, a frame that cannot go within 3 s is dropped, SEEN memory 1.5 s,
  TX LIMIT (OFF / 20 / 40 / 60 % of a minute), MIN BATTERY (OFF / 20 / 30 / 40 %, 5 % over to restart),
  LED, SCREEN (ON RELAY: lit at each relayed frame / KEYS ONLY; dark after the radio's own backlight
  time - the app cannot switch the backlight off), the receiver re-armed after 2 minutes quiet.
- Answers marked F_DIRECT are not repeated; a message or PING to one station waits 0.9 s more and is
  dropped when the addressee's answer is heard.
- Main screen: the last 4 relayed on top between two lines, then RELAYED / DROPPED / TX in three
  capsules (past 999: `1K` ... `65K`; the counters wrap after 65535), a line, the keys. STATIONS opens
  at its top, `[EXIT] BACK` at the right. A blinking `((o))` before `RELAY` while relaying.
- Code 3452/4096, assets 3449/3840.

## Tests

- `tools/ci.sh`: the 15 key tests (each test with a fixed random seed, `SEED=1`, so the results repeat;
  the screen pictures need Python's Pillow and are skipped without it). The GitHub workflow builds the
  three apps and runs it against uvk1-app-bench. Run it after every change.
- `krelay/tests/test_release6.js`: one check for each finding of the release-6 review (stack, TX lock,
  no callsign, the callsign's keys, saving, message numbers past the firmware's journal, stations that
  have gone).
- The matrix: `krelay/tests/run_matrix.py` (127 runs, 2-10 radios; results in `krelay/tests/results/`).
  The manual's section 8 is filled from release 6's run.
- State addresses (the tests read the apps' memory): `tools/ci.sh` takes them from the builds (GADDR,
  KLG, KRG = each app's `G`). Now: KChat 0x20001274, KLink 0x2000119c, KRelay 0x20000ff4. KChat: history
  49 bytes a message at state+40 (pointer), id at +13, cfg.me at +76, line at +90. KLink: stations at
  +200 (24 bytes each; sent at 13, answered at 14), line at +32, the relay call at +88. KRelay: line at
  +33, counters from +72.
- The tests find the bench in `WEB=...`, else `../uvk1-app-bench/web` next to this repository, else the
  workspace's `emulator/web`. The bench gives a blank boot callsign only for `' '`.
- The annotated pictures: `tools/doc/capture.js` (every screen) and `tools/doc/make_pics.py`; run both
  when a screen changes.

## Measured in the bench, release 6 (models - the radios decide)

4 minutes, each radio writes about every 2 minutes; delivered / shown delivered / sendings a message /
frames a message:

- ONE, no relay: 4 radios 100 / 100 / 1.03 / 2.2; 6: 100 / 100 / 1.06 / 2.8; 8: 100 / 100 / 1.11 / 3.8;
  10: 100 / 96 / 1.27 / 4.7. ALL, no relay, 6: 100 / 100 / 1.17 / 5.5.
- Two sides through a relay, ONE: 4: 93 / 100 / 1.19 / 4.9; 6: 93 / 95 / 1.16 / 4.9; 8: 88 / 95 / 1.40 /
  6.0. ALL, 6: 85 / 91 / 2.00 / 10.4.
- A relay everyone hears, 6 radios: ONE 98 / 98 / 1.13 / 4.3; ALL 94 / 94 / 1.95 / 9.4 - no relay is
  better there.
- Two relays (SLOT 1 + 2) over the same two sides, ONE, 6 radios: 92 / 89 / 1.49 / 7.3, against 95 / 95
  / 1.22 / 4.9 with one; both on one slot: 49 / 28.
- Several KLinks: one pinging, 7 answering: 52-71 % in the first round, 100 % by the fourth; two pressing
  PING ALL at the same moment: their PINGs collide (a few seconds apart: fine); every radio on AUTO PING
  1 MIN with 6 radios: 71 % answered, the air 28 % busy (2 MIN: 83 %, 19 %).

## UI conventions (keep them)

Status line: a capsule on the left (frequency, title or callsign), the word capsules 2 px left of the
battery. Key row (y 49): `[F] action [M] OK` / `[MENU] SELECT ... [EXIT] BACK`, a dotted line above it.
Settings: rows with values at the right, the statistics in capsules between dotted lines. Hint words in
capitals (the radio's tiny font has no lower case). Edit line: `ABC` box, `[M] ...` hint, `n/32` (or
`n/6`) at the right edge, the text on the bottom line; multi-tap with the key's letters shown.

## What was learned on real radios

- 48-byte frames with the chip's CRC flag: nothing received (the flag is only right for 72).
- REG_43 written by `tx_set_params` (25 kHz) while receiving narrow: frames distorted.
- The speaker amplifier needs about 60 ms after the audio path is switched on, or short tones are lost.
- An app whose code is 4008 bytes is refused ("REINSTALL APP"); padded to 4096 it starts. A report for
  F4HWN is ready (`f4hwn-bug/` in the release-6 package): check it still happens with the current
  firmware, fill in the UV Studio version, file it at armel/uv-k1-k5v3-firmware-custom.
- KChat 3.0-3.3 from the Apps menu: the stack overflow above (fixed in 3.4).

## Open items

1. **On the radios over time:** a relay on a high spot with two sides; two relays; ONE with 4-6 radios
   (watch for an extra ACK now and then); a switch-off with KChat open after 30+ messages; a VFO with a
   CTCSS / DCS tone; KLink 2.3's PINGs (the new end of a transmission); battery time with the receiver
   always on (none of the apps lets the receiver sleep - see below).
2. **When there is room in KChat** (4 bytes of code, 1 of assets now):
   - a TX offset on the VFO is noticed by no app (it hears the net and transmits elsewhere): the check
     (`tx_freq() != rx_freq()` before transmitting) costs 20 bytes in KChat; wanted in all three at once;
   - KChat's hint for key 0 lists `_` in the callsign too (never chosen): 16 bytes of assets;
   - KChat forgetting a heard station after 5 minutes: 72 bytes of code;
   - a queue of two or three waiting answers (ALL's count is short when someone else writes within
     13 s): 60-100 bytes by estimate;
   - where bytes can come from: the text `SET CALLSIGN` (13 bytes of assets), the API and state
     pointers in one object for the screens as in KLink and KRelay, the unused `cfg.last`.
3. Small, not fixed: with two relays the views name the relay heard last, not the one that carried that
   message; KLink may end a wait one station early when a PONG comes both directly and as a relay's copy
   (seen in the code only); KRelay's counters wrap after 65535.
4. Ideas, measured or discussed, not started: store-and-forward in KRelay (about 300 bytes RAM and 300
   code); PONGs in 32 slots (KLink's first PING 8 radios 52 -> 80 %); KLink repeating a PING ALL that
   found new stations; a duty-cycled receiver to save battery (needs a longer preamble or a wake frame
   from the sender, as the Gogu firmware does; KRelay must stay awake); a scanner mode that finds chat
   traffic (an app can retune about 2.5 ms per frequency, as BandScan and Spectrum3D show).
5. Bench gaps: no firmware main screen / menus, no BK4819 CTCSS / DTMF registers, no K5Viewer, no
   K-plug; one carrier model per frequency. The noise and collision models are models.

## How to work on it

- Clone this repository and uvk1-app-bench side by side (or unzip the workspace: `emulator/`,
  `user-apps/`).
- Change, `./build.sh`, run the app's tests and `tools/ci.sh`, look at bench screens (the tests write
  screens; `tests/png.py` draws them), then the pictures (`tools/doc/`) and the documents.
- Release checklist: every test passes (also the golden runs and the relay tests `test_direct`,
  `test_asym`, `test_off`, `test_forget`, `test_big`); random keys on mixed groups with relays, KLinks,
  noise and relaunches show no fault; the stack measured (240 bytes or more from the Apps menu); a clean
  clone rebuilds byte-identical `.app` files; CHANGELOG, README, the manual (EN and BG) and this file
  updated; the GitHub check green.
