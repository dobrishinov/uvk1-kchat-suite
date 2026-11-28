# KChat

Text chat between radios for the F4HWN firmware on the Quansheng UV-K1 /
UV-K5 V3, as an overlay app. Messages to everyone or to one station, with
acknowledgements, over the BK4819 FSK modem on the frequency the radio is on.

**Status: 3.4 (release 6).** On real UV-K1 radios: 1.4 delivered 13 of 13 messages; 2.x ran on six
radios (chat, ACKs, PINGs to KLink). 3.0 adds the relay (KRelay) and is tested in the UV-K1 app
bench (emulator) only. Works with KLink 2.3 and KRelay 1.4 (frames start `K3`: older versions do
not take part).

## Using it

Install `KChat.app` with UV Studio, tune the radio (VFO or channel, FM) to an
agreed simplex frequency, open KChat. All radios must be in KChat to receive.

Your callsign comes from the radio's boot message (CHIRP:
*Message Line 1*), up to 6 characters. With none set, KChat asks for one first (EXIT there
closes KChat: it cannot work without one); it is the first item of the settings.

| Key | Chat | Message open |
| --- | --- | --- |
| `0`-`9` | multi-tap letters (the key's letters are shown as a hint) | |
| `*` | `ABC` / `abc` / `123` | |
| `F` | delete; on an empty line: next **TO:** | |
| `UP` / `DOWN` | select a message (the first press: the newest; UP goes up, as in the menus); while one is selected, writing waits | |
| `MENU` | open the selected message, else send; empty line: settings | received: REPLY; ours: RESEND |
| `PTT` | send | |
| `EXIT` | leave the selection / field, then quit | back |

**TO:** F turns it round: `ALL`, `?` (a field for a call not heard yet), the stations heard
since KChat started in the chat (the list starts empty; KLink radios are left out), `ALL`
again.

**Settings** (MENU on an empty line; UP / DOWN choose, MENU selects the next value, EXIT back): `CALLSIGN`
(edited in the chat's edit line), `GROUP DELIVERY` `ONE` / `ALL` / `OFF` (for messages to
everyone; a message to one station is always acknowledged), `REPEATS` `1`-`3` (`DISABLED`
unless GROUP DELIVERY is OFF), `SOUND`, `LED`, `CLEAR CHAT` (empties the history). The bandwidth is
the VFO's (the radio's W/N): all radios must use the same. Below a
dotted line, the frames heard since KChat opened: `GOOD FRAMES`, `CRC ERRORS`, `NEVER ENDED`.

**Status line:** the frequency in a capsule on the left; 2 pixels left of the battery (wherever it
begins: 100% is a digit wider), on every screen,
`MESSAGE` blinks while a message is unread (until a key is pressed), `WAIT n` counts down the seconds until a message
may go again, and `WRONG BW` shows while frames come with the other bandwidth (each frame
carries the sender's).

**Hint row** (between the page capsule on the left and the mode box `ABC` / `abc` / `123` on
the right): what MENU does and the TO: - `[M] OPT [F] TO:ALL` on an empty line, `[M] OPEN`
with a message selected, `[M] SEND TO:...` while writing, `[M] APPLY [F] TO:?` while writing a
new call, `[M] APPLY CALLSIGN` while editing the callsign. With a
message selected the history has the keys: only `[M] OPEN` shows, nothing is written, the edit line shows its text (or `WRITE...`)
without a cursor; DOWN past the newest (or EXIT) goes back to writing, where the cursor blinks. While typing,
the key's letters, the current one in a capsule; a moment's `[F] DELETE`, `[*] abc`...,
`[M] SENDING...`.

**Sound:** two short low tones for a message received (the setting SOUND); played with 60 ms
for the speaker amplifier to settle, the modem off meanwhile (about 0.2 s).

**LEDs:** red while sending, green while a frame comes in, a short blink every 2 s while a
message is unread (any key clears it).

History marks: `>` received, a solid arrow: received, to you only, `<` sent, then on
the right the try while waiting (`1/3`), a check: delivered, `!` not delivered after three
tries, `-` sent without delivery reports, `X` transmitting not allowed (TX lock, battery), `R`
received through the relay. The
history is in pages of 5; a new page starts at its top. The last 20 messages (4 pages; 35 up to 3.3: the stack) are kept
while KChat is open.

**Message view:** the state on top (`DELIVERED`, `NOT DELIVERED`, `NOT SENT`, `SENT`,
`SENDING 1/3`; `RECEIVED VIA <relay>` / `DELIVERED VIA <relay>` through the relay); to everyone, who delivered it (ONE) or how many (ALL) in a capsule at the right
and, for your last message, the first four names in capsules from the right (`+` rightmost for
more); the text below. MENU: on a received message REPLY (TO: its sender), on one of ours
RESEND (its text and TO: back in the edit line: MENU sends it again).

## How it works

Frame: 72 bytes, 1200 baud, about 0.57 s on the air, driven as SMS for fun drives the modem
(the VFO's own filter, the modem's CRC, which is only right for this length): `K3`, type (TEXT / ACK), message id, from (6), to (6, empty for
everyone), text (32), relayed (1: KRelay sets it), the relay's callsign (6), zeros. All radios must use the same VFO bandwidth.

- **To one station:** only that station acknowledges, at once.
- **To everyone**, by the setting: `ONE` (default) - one acknowledgement is enough: each
  receiver waits a random slot (8 slots of 0.76 s) and stays quiet when it hears another's ACK
  for the same message (up to 3.3 also at a garbled frame: taken out in 3.4, see the CHANGELOG), so the air carries one ACK
  however many listen; `ALL` - each answers in one of
  16 slots and the sender counts them, up to 13.5 s, less once every station it had heard
  before sending has answered; `OFF` - no answers, the message
  goes out 1-3 times (the repeats setting).
- **No ACK:** sent again twice with the same id; receivers show it once and
  acknowledge again.
- A frame coming in delays an ACK (listen before talk); keys pressed while
  transmitting are queued; a frame that brings no words for 200 ms (noise) is dropped at once.
- **Through a relay** (KRelay, one hop): once a relayed frame is heard (its own message coming
  back counts), and until none has come for 5 minutes, every wait is 3.5 s longer (a relay in slot 1 or 2); a relayed copy of a message
  had directly gets no second ACK (one heard only through the relay is answered again on a
  repeat: its ACK was lost); an ACK is counted once per station; ALL asks once more when a
  station heard before has not answered; the first ACK to a message heard directly is marked
  (F_DIRECT) so the relay does not repeat it; OFF's repeats are 4.7 s apart (they met the relay's
  copies at 1.2 s). Which setting for which net: see NETWORK-GUIDE.md in the release.

KChat answers a PING from KLink (a separate app: the stations around, the link both ways)
with a PONG: its battery and the signal it heard the PING with - to everyone in one of 16
slots, to this station at once.

The type byte carries flags: 0x10 every receiver answers, 0x20 no answer, 0x40 sent with a 25 kHz
filter (for `WRONG BW`), 0x80 on an ACK / PONG: heard directly (a relay skips it); type 3 is not used (the announcement of 1.x-2.x).

In the bench, with the FSK collision model of v17, every message to everyone
was acknowledged within three tries with up to 7 listeners; about one in three
first tries collides with 5 or more listeners (two pick the same first slot).

## Limits

KChat receives only while it is open (an overlay app). The history and the
heard list are lost when it closes; the callsign, the settings and the last message number are
kept (the number goes on, so a restart never reuses one the others still hold). Not compatible with GOGUFW's Messenger or GMessenger (own,
shorter frame). Code: 4092 of the 4096 bytes, assets 3839 of the 3840-byte asset area. Stack: 364 bytes left at the deepest point when opened from the Apps menu on a radio (the bench v26 starts apps there). The
screens are code blobs in the assets: a helper library (`blob_lib.c`) and three screens
(`chat_blob.c`, `view_blob.c`, `set_blob.c`), each linked behind the library at two addresses;
the words that move with the base are listed after the screen, and the app copies the library
and the screen into the stack, adds the load address to those words and runs it. The app's state
and history live in app_main's stack; about 0.47 KB of stack is left in the bench at the deepest
point.

## Build and test

`./build.sh` (arm-none-eabi-gcc 13.2 and Python 3), from this folder or from
`App/apps/kchat` in the firmware tree. In the workspace,
`node tests/test_net.js 3 [one]`, `node tests/test_ack_stats.js 6 10`,
`node tests/test_read_rx.js`, `node tests/test_settings.js`, `node tests/test_leds.js` and
`node tests/test_crc.js`, `node tests/test_noise.js [ping]`, `node tests/test_features.js`, `node tests/test_restart.js`,
`node tests/test_full.js` (a full history);
`node tests/golden.js check tests/golden-3.4.json` (the golden runs on fixed timing: every frame
and screen as recorded - for clean-ups; the 3.0 and 2.8 records went with the 35-message history). Through the relay:
`../krelay/tests/test_relay.js`, `../krelay/tests/test_big.js`.
run KChat on several emulated radios.

## License

Apache License 2.0, see LICENSE and NOTICE.
