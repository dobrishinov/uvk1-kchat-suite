# KLink

The link to the stations around - a radio check for KChat. F4HWN overlay app for the Quansheng
UV-K1 / UV-K5 V3 (replaces KPing).

**Status: 2.2 (release 6), tested in the UV-K1 app bench (emulator) only.** Use with KChat 3.4 and KRelay 1.4 (frames start `K3`).

## The list

The stations heard on the frequency the radio is on (any KChat or KLink frame), newest first,
up to 12 in 3 pages of 4 (arrows at the right). Columns, under icons:

| Icon | | |
| --- | --- | --- |
| antenna | the station | |
| arrow going back round | how long ago it was heard | `45S`, `3M` |
| battery | its battery, from its PONG | `72%` |
| arrow up + bars | from me: the signal it heard our PING with (-dBm), from its PONG | `-98` |
| arrow down + bars | to me: the signal we hear it with (-dBm) | `-101` |

A station only heard in the chat shows how we hear it; a PING fills in the rest. No value: a dash.
A station heard only through the relay has no "to me" signal (what comes is the relay's).

**Keys:** F turns the action round - `PING ALL`, `OPEN` (the station in detail; MENU there
pings it alone), `SETTINGS` - and MENU (`[M] OK`) does it. UP / DOWN choose a station, EXIT
quits.

**Bottom row while it pings:** a blinking `PINGING` capsule (right of the list's row, left of the page
arrows; in the middle of a station's page), shown from the press: `g.wait` and `g.blink` are set before
the PING goes out, the screen draws it when both are set.

**Status line:** the frequency on the left; by the battery `WAIT n` (seconds till the answers
are in: up to 13.5 s for PING ALL, 2.5 s for one station; less once every station in the list
has answered; then 2.5 s more for each station that did not answer, asked once more on its own), `AUTO P n` (seconds, or m:ss, till the next AUTO PING), `[AP]` before `WAIT`
while AUTO PING is on, `WRONG BW` (a frame came with the other bandwidth: set every radio's VFO
to the same W/N).

## A station in detail (OPEN)

The signal from me (up) and to me (down), each in S units (IARU above 30 MHz: S9 = -93 dBm, 6 dB
a unit), dBm and a bar of 10 parts (-130 to -70 dBm); the best and the worst both ways; how many
PINGs it answered (`ANSWERED 4/5 80%`), its battery, when it was last heard and how many frames
came from it; for a station only heard through the relay, `VIA <relay> <-dBm>` on the "to me"
row (the relay's signal). MENU pings it; EXIT goes back.

## Settings

MENU selects the next value, UP / DOWN choose, EXIT back.

| Setting | Values | |
| --- | --- | --- |
| `CALLSIGN` | 1-6 characters | MENU opens the callsign screen: written as in KChat (multi-tap with the key's letters shown, `*` ABC / 123, F deletes, `[M] APPLY CALLSIGN`, EXIT cancels). At first the boot message's; asked at the start when there is none. |
| `AUTO PING` | OFF / 15S / 30S / 1M / 2M / 5M | A PING to everyone at that interval (0-4 s more at random), never while answers to ours or another KLink's are awaited; any PING starts the count again. Off at every start. |
| `ANSWER PINGS` | ON / OFF | Off: answers no PINGs (listens and pings only). |
| `LED` | ON / OFF | Red while sending, green while a frame comes in. |
| `ORDER` | LAST HEARD / FIRST HEARD | Last heard: newest on top, rows move. First heard: rows stay, a new station goes to the end (full: the one heard longest ago goes). |
| `CLEAR LIST` | | Clears the stations and their counts. |

Below a line: the frames heard - good, CRC errors, never ended (a false sync on noise).

## How it works

Frames as KChat's: 72 bytes with the modem's CRC, 1200 baud, the VFO's own filter. PING is type
4 (to everyone, or to one station: bytes 10-15), PONG type 5 (bytes 16-17: battery % + 1 and
-dBm + 1); flag 0x40: sent with a 25 kHz filter. KChat (2.5+) and KLink answer a PING to
everyone in one of 16 slots of 0.76 s, a PING to themselves at once.

Code: 3808 of 4096 bytes; the screens are code blobs in the assets (3808 of 3840 bytes): a helper library (blob_lib.c) and two parts (scr_a.c: list and detail; scr_b.c: settings and callsign), the library and ONE part copied
into the stack and moved to where they run, as in KChat. About 0.8 KB of stack free at the
deepest point in the bench.

## Build and test

`./build.sh` (arm-none-eabi-gcc, Python 3). In the workspace: `node tests/test_klink.js`, `node tests/test_first_ping.js`,
`node tests/test_interop.js`, `node tests/test_edges.js`, `node tests/test_auto_two.js`,
`node tests/test_matrix.js`, `node tests/test_settings.js`.

A radio holds one answer at a time: a second PING that comes while its PONG to the first still
waits for its slot gets none. So AUTO PING waits for the answers to another KLink's PING to
everyone before its own (and 0-4 s more at random). Two PINGs sent at the very same moment meet
and neither is heard.

## License

Apache License 2.0, see LICENSE and NOTICE.
