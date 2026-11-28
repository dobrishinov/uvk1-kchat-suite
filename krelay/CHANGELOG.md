# Changelog

## 1.4 (release 6)

- The main screen: the last 4 relayed on top between two lines, then RELAYED, DROPPED and TX in three
  capsules, a line, the keys; a count past 999 in thousands (1K ... 65K), TX at most 99 % - 'RELAYED
  65535' and 'DROPPED 65535' ran into each other.
- SCREEN's values say what they do: ON RELAY (lit at every relayed frame) / KEYS ONLY (1.3: ON / AUTO
  OFF). Both go dark after the radio's own backlight time; with the radio's backlight always on, the
  screen stays on (the app cannot switch the backlight off).
- **It asks the radio before every copy** (`tx_state`): 1.3 transmitted where the radio does not allow
  it (TX lock, battery). A copy that may not go is counted as dropped.
- **The stack.** The screens are a helper library and two parts (main + stations; settings + callsign):
  the stack holds 1.8 KiB of them at a time, not 2.7. 1.3 ran 68-100 bytes over the stack's end when
  opened from the Apps menu on a radio; now 772 bytes are left.
- No callsign: `OFF` on the status line (1.3 showed RELAY and its icon while relaying nothing).
- STATIONS opens at its top (1.3: where the first station heard had moved to); `[EXIT] BACK` at the
  right as on every screen, the page arrows at the left; the main screen's head where KLink's list has it.
- The callsign's keys as KChat's (no space), 1.0 s for a letter, `ABC` / `123` after `*`; ages in hours.
- The modem's set-up no longer written twice at every re-arm.
- Code 3440 of 4096, assets 3370 of 3840.


## 1.3 (release 5)

- Main screen: DROPPED where HEARD was (the stations heard: the STATIONS page); the settings show
  three statistics (GOOD FRAMES, CRC ERRORS, NEVER ENDED) and the dotted line under them, as KLink
  and KChat (the fourth took the line's row).
- A blinking ((o)) before RELAY on the status line while it relays (none with OFF, LOW BAT,
  TX LIMIT); 4 px before the capsule.
- No callsign on the first start: EXIT closes KRelay (it cannot relay without one).
- The type name of the unused type 3 (HELLO of KChat 1.x-2.x) removed.

## Tests (release 4)

- test_forget.js: the relay switched off - KChat 3.2 and KLink 2.0 forget it after 5 minutes.
- test_direct.js, test_big.js: KLink 2.0's state (its station table at +200; KLG / KLS for older
  builds).

## 1.2 (release 3)

- An ACK / PONG marked F_DIRECT (KChat 3.1, KLink 1.9) is not repeated: the station it answers
  hears it directly. The station list still notes the sender.
- A message or PING to one station: its copy waits 0.9 s longer, so the addressee's instant answer
  (ACK / PONG) is not covered by the copy (the relay, transmitting, never heard it: the sender
  tried again and again); when that answer is heard, the waiting copy is dropped (the addressee
  has it). Release 2, a relay on SLOT 1 near two neighbours: 2 of 6 direct messages and PINGs got
  through (2.7 tries, 3 copies); 1.2: 6 of 6, 1 try, no copy. One-way link: 6 of 6.
- Tests: test_direct.js (to one station: neighbours, across, one-way; SLOT 1 and 2), test_asym.js
  (a one-way link), test_off.js (GROUP DELIVERY OFF through the relay); test_big.js gains the ping
  scenario (KLink AUTO PING among chatting stations) and MODE=OFF.

## 1.1 (release 2)

- RELAY: SLOT 1 / SLOT 2 / OFF (was CHAT+LINK / CHAT / OFF): everything is relayed; SLOT 1 waits
  0.2-0.5 s, SLOT 2 0.9-1.2 s - two relays in reach of the same stations get different slots and
  their copies never meet (bench, 8 stations and two relays: 87% to the other side against 17% with
  both on SLOT 1).
- Frames start `K3` (KChat 3.0, KLink 1.8).
- Tests: test_relay.js (KChat through the relay), test_big.js (10 stations, two relays, KLinks and
  noise).

## 1.0

- First version: relays each KChat / KLink frame heard directly once (one hop), with a random
  pause and listen before talk, a queue of 4 (3 s at most), TX LIMIT, MIN BATTERY, a receiver
  watchdog; main screen, stations, settings, callsign screen.
