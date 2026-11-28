# KRelay

A relay (digipeater) for KChat and KLink. F4HWN overlay app for the Quansheng UV-K1 / UV-K5 V3.

**Status: 1.4 (release 6), tested in the UV-K1 app bench (emulator) only.** With KChat 3.4 and
KLink 2.3 (frames start `K3`).

## What it does

A radio left high up with KRelay open: every KChat / KLink frame it hears **directly** goes out
once more on the same frequency (after a pause by its SLOT), so two stations that do not hear each other can talk through it.
**One hop:** a frame already relayed is never relayed again. The frame goes out as it came, with
byte 48 set to 1 and the relay's callsign in bytes 49-54.

Safe on its own:
- a pause at random by its SLOT - SLOT 1 0.2-0.5 s, SLOT 2 0.9-1.2 s: two relays in reach of the
  same stations get different slots, so their copies never meet - and never over a frame coming
  in (listen before talk); a message or PING to one station waits 0.9 s more, and is not copied
  at all once the addressee's answer is heard;
- answers marked "heard directly" (F_DIRECT, KChat 3.1 / KLink 1.9) are not repeated;
- each frame heard goes out once (a sender's retry, 2 s or more later, again);
- up to 4 frames wait their turn; one that could not go within 3 s is dropped (too late);
- `TX LIMIT` caps its share of the air in a minute; `MIN BATTERY` stops it on a low battery
  (again 5 % above the line);
- the receiver is set up again after 2 minutes without a frame; a false sync on noise is dropped
  after 200 ms; at most 1 s on the air per frame.

## Screens

- **Main:** the frequency; by the battery `RELAY` (with a blinking `((o))` before it while it
  relays), `OFF`, `LOW BAT` or `TX LIMIT`; the last 4 frames relayed on top, then the counts in three capsules under them (`RELAYED`, `DROPPED` = frames not relayed:
  a repeat within 1.5 s, the queue full, too late; `TX` = last minute's share of the air; past 999 in thousands: 1K ... 65K); the frames listed (from > to,
  MSG / ACK / PING / PONG, how long ago).
- **STATIONS:** whom it relays for - how long ago, frames relayed, -dBm (3 pages of 4).
- **Settings (6):** `CALLSIGN`, `RELAY` (SLOT 1 / SLOT 2 / OFF), `MIN BATTERY` (OFF / 20 / 30 /
  40 %), `TX LIMIT` (OFF / 20 / 40 / 60 % of a minute), `LED`, `SCREEN` (ON RELAY: lit at each relayed frame / KEYS
  ONLY: only by a key; dark after the radio's own backlight time); then GOOD FRAMES, CRC ERRORS, NEVER ENDED.

Keys: F turns the action round (STATIONS, SETTINGS), MENU does it, UP / DOWN, EXIT back or quit.
Keys pressed while a frame goes out are kept and done after it.

Code 3440 of 4096 bytes, assets 3370 of 3840 (the screens are a helper library and two parts, as in KLink and KChat: scr_a.c main and stations, scr_b.c settings and callsign); about
0.77 KB of stack free at the deepest point in the bench.

## Tests

In the workspace: `node tests/test_krelay.js` (relaying through, OFF, LOW BAT, TX LIMIT, the
screens, random keys), `node tests/test_relay.js` (KChat through the relay: frames per message),
`node tests/test_big.js one|two|same|small|mixed|ping [seed]` (many radios, one or two relays;
MODE=ONE|ALL|OFF), `node tests/test_asym.js` (a one-way link), `node tests/test_off.js [repeats]`,
`node tests/test_direct.js` (messages and PINGs to one station), `node tests/test_forget.js`
(the relay switched off: forgotten after 5 minutes).

## License

Apache License 2.0, see LICENSE and NOTICE.
