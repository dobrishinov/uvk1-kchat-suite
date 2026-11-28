# Changelog

## 2.3 (release 6)

- While a PING goes out and its answers are awaited, a `PINGING` capsule blinks at the right of the
  bottom row (left of the page arrows), and in the middle of a station's page; the row itself keeps
  showing the keys (`F` and `MENU` work as always). 2.2 showed nothing until `WAIT n` came after the
  transmission. `WAIT n` now shows from the press (3 s for one station, 13 s for all).
- The end of a transmission as KChat does it (since 1.9, on radios): the PA register, then the modem
  reset as its own sequence - the same steps, the last two swapped; 16 bytes of assets less.
- The screens' code built with -fno-tree-vrp too. Code 3876 of 4096, assets 3830 of 3840.

## 2.2 (release 6)

- `F` on the list: PING ALL, OPEN, SETTINGS (PING <one station> left out: the station's detail page
  has it, `MENU` there).
- **The stack.** The screens are a helper library and two parts (list + detail; settings + callsign),
  as KChat's, not one blob: the stack holds 2.4 KiB of them at a time, not 3.2. 2.1 ran 44-76 bytes over
  the stack's end when opened from the Apps menu on a radio (into a K5Viewer buffer); now 756 bytes are left.
- A station that did not answer in three rounds in a row is not asked on its own any more (it cost a
  PING, and a relay's copy, every round until CLEAR LIST) and no longer holds up the early stop; a PING
  to everyone still reaches it, and any frame from it counts again.
- No PONG while there is no callsign (2.1 at the callsign prompt answered with an empty one).
- The callsign's keys as KChat's: 0 `@ # ~ 0`, 1 `. , ? ! / - 1` (no space); a letter settles after 1.0 s
  (0.9 before); `ABC` / `123` for a moment after `*`.
- Ages in hours after 60 minutes (`2H`; 2.1 went on in minutes).
- The modem's set-up is no longer written twice at every re-arm (40 bytes of assets, 30 ms less deaf);
  the unused field `wait_one` and four unused helpers gone; the API and the state in one object for the
  screens (fewer addresses to relocate).
- Code 3808 of 4096, assets 3808 of 3840.


## 2.1 (release 5)

- A battery not known (a station heard only in the chat, no PONG yet): a dash in the middle of the
  column, as the signal columns.
- No callsign on the first start: EXIT closes KLink (it cannot PING without one).
- The screens built with -fno-tree-ccp as well (room for the dash).

## 2.0 (release 4)

- The relay is forgotten 5 minutes after the last relayed frame: PING waits as without a relay
  again (1.9 kept it until KLink was closed).

## 1.9 (release 3)

- A PONG to a PING to everyone heard directly carries the mark F_DIRECT (0x80): KRelay 1.2 does not
  repeat it. A PONG to a follow-up (to this station) goes without, so a relay still carries it.

## 1.8 (release 2)

- The relay: frames start `K3` (with KChat 3.0, KRelay 1.1); waits 3.5 s longer once a relay is
  heard; a station heard only through it keeps no "to me" signal (the relay's is not the
  station's): its detail shows `VIA <relay> <-dBm of the relay>` on the "to me" row, at the right.
- No value: a dash under the middle of its icon (both columns).
- The screens' flags (-fno-expensive-optimizations -fno-tree-ch) for room in the assets.

## 1.7 (release 1)

- Settings, 6 as KChat's: `ANSWER PINGS` ON / OFF (off: this KLink answers no PINGs - it listens
  and pings, silent otherwise) and `ORDER` LAST HEARD / FIRST HEARD (first heard: the rows stay
  where they are, a new station goes to the end - nothing jumps while you watch one); both kept.
  `[MENU] SELECT` (was CHANGE).
- The callsign screen: `CALLSIGN` on top, an antenna, `ENTER YOUR CALLSIGN` / `IT GOES WITH EVERY
  PING`, and the edit line - no settings list behind it.
- The status line's capsules sit 2 pixels left of wherever the battery begins (100% cut a letter).
- The keys' row 1 pixel higher on every screen, as KChat's.
- tests/test_settings.js; test_interop and test_matrix wait for the follow-ups.

## 1.6

- Follow-ups: after a PING's wait, every station it went to that did not answer is asked once
  more on its own (a PONG lost in a collision or to noise); they count in the same round, not as
  another PING. A PING to one station that does not answer is so asked twice. Bench, KLink with
  6 KChat: the answers counted were 4-8 of 8 per station with 1.5, every one with 1.6.
- A frame that brings no words for 200 ms is noise (a false sync): the receiver is re-armed at
  once (it waited 1.2 s, deaf to real frames meanwhile). With noise: 2-6 of 6-8 PINGs answered per
  station with 1.5, 6-8 of 7-8 with 1.6.
- Checked: KLink with 1-3 KLinks, with 1, 3, 6 KChat, mixed, with noise (tests/test_matrix.js).

## 1.5

- AUTO PING with other KLinks around: it waits for the answers to another KLink's PING to everyone
  (13.5 s) before its own, and 0-4 s more at random each time (also when switched on). Two
  KLinks switched on together stayed in step and their PINGs met every time; and a radio holds
  one answer at a time, so PINGs close together lost answers. Bench, two KLinks on AUTO PING
  15S for 150 s: 1.4 got 0 answers of 18 PINGs from a KChat, 1.5 all of them.
- A station open in detail that falls off a full list (12) takes the screen back to the list
  (it showed another station).
- Checked: random keys on every radio of groups of 3-6 (KChat and KLink, noise, relaunches), a
  full list, two PINGs at once, AUTO PING with chat traffic, a full KChat history, no callsign,
  a PING to a station that is gone (tests/test_edges.js, tests/test_auto_two.js).

## 1.4

- The column icons 1 pixel higher, off the dotted line.
- Checked with three KChat (2.6) and a second KLink together: PING ALL answered by all, PING one by
  that station only, KLink to KLink both ways, chat messages untouched (tests/test_interop.js).

## 1.3

- Fix: a PING ALL stopped counting at the early stop (every station in the list answered), and
  the PONGs still coming were dropped - with few stations heard before it, most rows stayed
  without battery and "from me". Every PONG to the last PING is used now; a station that was not
  in the list when it went is counted as pinged too.
- The callsign is written as in KChat: the key's letters with the current one in a capsule, `*`
  for ABC / 123 (the box shows it), a moment's `[F] DELETE` and `[*] UPPERCASE` / `NUMERIC`.
- AUTO PING starts off at every start (not kept).
- Back from the settings the action stays SETTINGS (as in 1.0).

## 1.2

- The detail screen's lines 3 pixels lower: the same space above them and below, to the dotted line.

## 1.1

- The detail and settings screens: the key row (and the detail's dotted line above it) as low as on
  the list.
- Back from the settings, the action is PING ALL again.

## 1.0

- KPing renamed KLink, and grown: the list (12 stations, 3 pages of 4, arrows), the frequency
  and `WAIT n` / `AUTO P n` / `[AP]` / `WRONG BW` in the status line, F turns the action round
  (PING ALL, PING one station, OPEN, SETTINGS) and MENU does it.
- A station in detail: the signal both ways in S units, dBm and a bar, best and worst, PINGs
  answered, battery, when last heard, frames.
- Settings: CALLSIGN (written with the keys), AUTO PING (15 s - 5 min), LED, CLEAR LIST, the frame
  statistics.
- Answers PINGs (KLink to KLink), marks its frames with the bandwidth.
- The screens as a code blob in the assets (as KChat).
