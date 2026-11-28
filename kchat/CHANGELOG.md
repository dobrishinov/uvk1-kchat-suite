# Changelog

## 3.4 (release 6)

From the final check of release 5 (the code read, simulations, one fault seen on a radio).

- **The stack: 20 messages of history (35 before).** On a radio the firmware has used 664-792 bytes of
  its stack when it calls the app; 3.0-3.3 ran 284-316 bytes over its end when opened from the Apps
  menu and overwrote the firmware's `gAssetsDelta` (its fonts, icons and texts gone until a restart);
  from the power-on resume, 188 bytes over, it only reached a K5Viewer buffer, and 2.8 (180-212) too.
  Now 364 bytes are left at the deepest point from the Apps menu.
- ONE: a garbled frame no longer cancels the waiting ACK (only another's clean ACK for the same
  message does). When the two earliest ACKs met, every other listener stayed quiet and the sender sent
  again. Bench, no relay: 6 radios 1.47 -> 1.06 sendings a message, 10 radios shown delivered 70% -> 96%;
  with a relay everyone hears, 6 radios: 74% -> 98%.
- No callsign yet: no frame is taken (3.3 at the callsign prompt answered every message to everyone at
  once with an empty callsign, which silenced the real ACKs in ONE: 0 of 6 shown delivered).
- Message numbers are reserved 16 at a time (the settings saved once in 16 messages, before the first
  goes). 3.3 saved at every message: past the firmware's journal (about 25 changes a run) a
  switch-off with the app open brought back an old number, and the next messages were taken for repeats.
- The callsign: saved as it is entered; MENU on an empty field does nothing (3.3 went on to the chat
  with no callsign); no space (key 0 gives @ # ~ 0 there, and in TO: ?); UP / DOWN do nothing and the
  history is hidden while it is typed, `SET CALLSIGN` large instead; leaving the field goes to SETTINGS.
- ALL: eight names (four before) are remembered for the count: past the fourth, a station's answer heard
  directly and through the relay could count twice.
- `ABC` / `abc` / `123` for a moment after `*` (the long words gone), `_` for the space in the key's hint:
  room for the above. The unused "..." mark, a redundant clearing of the callsign at start and of TO: on
  EXIT, an unneeded declaration: gone. Built with -fno-ipa-cp -fno-ssa-phiopt -fno-tree-ter too.
- Code 4092 of 4096, assets 3839 of 3840 (the text `SET CALLSIGN`, 13 bytes, is the first to give back).
- Tests: golden-3.4.json (the history scenario changed), ../krelay/tests/test_release6.js.


## 3.3 (release 5)

- No callsign on the first start (no boot message): EXIT closes KChat - it cannot work without one
  (3.2 went on and answered with an empty callsign, which the others ignore). The ask-again on
  sending is gone with it (no room needed).
- Clean-up: the unused value "ON" (ANNOUNCE's) out of the settings' table; type 3 named as unused.

## 3.2 (release 4)

- The relay is forgotten 5 minutes after the last relayed frame (a countdown on the 5-second
  battery tick): the waits, ALL and OFF are as without a relay again. 3.1 kept the relay until
  KChat was closed: with the relay switched off, ALL still waited 17 s and asked a second time.
- Room: the main code built with -fno-reorder-blocks (4 bytes; no change in behaviour: the golden
  runs are the same).
- Tests: ../krelay/tests/test_forget.js.

## 3.1 (release 3)

- The first ACK to a message heard directly, and a PONG to a PING to everyone heard directly, carry
  the mark F_DIRECT (0x80 in the type byte): its sender hears it too, so KRelay 1.2 does not repeat
  it. An ACK to a repeat (ours was lost) and a PONG to a PING to us go without the mark, so a relay
  carries them when the sender cannot hear us directly (a one-way link). Bench, through the relay:
  ALL 77 -> 87 % (4 stations), 49 -> 61 % (10 stations, heavy), fewer frames per message.
- GROUP DELIVERY OFF: once a relay is heard the repeats are 4.7 s apart (1.2 s + 3.5 s) - 1.2 s
  apart they met the relay's copies (bench, 3 repeats: 82 -> 84 %, under heavy traffic 67 -> 73 %).
- Room for it without taking anything out: the boot callsign copied with put_s, WRONG BW and the
  relay's first wait written shorter, the selection when the oldest message is dropped written
  shorter (the oldest open in the view: the view closes and nothing stays selected); an unused
  state field (tone_at) removed.
- Tests: test_full.js (a full history).

## 3.0 (release 2)

- The relay (KRelay, one hop): longer waits once a relay is heard (+3.5 s, slot 1 or 2), no second
  ACK for a relayed copy of a message had directly, an ACK counted once per station, ALL asks once
  more through a relay when a station heard before has not answered, `R` on the history row and
  RECEIVED / DELIVERED VIA <relay> in the view. Bench: a message to one station through the relay
  1 try and 1 ACK (2.8: ~2.7 tries, 2 ACKs); ALL through the relay 86-91% (2.8: 85%).
- RESEND (in the view of one of ours: its text and TO: back in the edit line) instead of S1 / S2;
  CLEAR CHAT (last in the settings) instead of ANNOUNCE AT START; DELIVERY (ALL) is GROUP DELIVERY.
- Frames start `K3`: older versions do not take part.
- Clean-ups that change nothing (checked by golden runs against 2.8); the screens' flags; packed
  texts share their ends.
- Tried and left out (measured worse): listen-before-send, the message tone later, ALL asking again
  twice, not waiting for a station that missed the last message.

## 2.8 (release 1)

- The status line's word (`MESSAGE`, `WAIT n`, `WRONG BW`) sits 2 pixels left of wherever the
  battery begins: at 100% (a digit wider) its last letter was cut.
- Settings: `[MENU] SELECT` (was CHANGE).

## 2.7

- A frame that brings no words for 200 ms is noise (a false sync): re-armed at once. 2.6 waited
  1.2 s from its start, deaf to real frames meanwhile (a frame brings 4 words every 53 ms).

## 2.6

- KLink radios (their PINGs and PONGs) no longer go into the chat's heard list: they are no chat
  stations, and in ALL the wait counted them and never stopped early. Checked with three KChat
  and two KLink together (tests in ../klink/tests/test_interop.js).

## 2.5

- PING (KLink): answered only when it is to everyone or to this station; to this station at
  once (no slot), to everyone in one of 16 slots as before.
- `WRONG BW` from PINGs too (KLink marks them). KPing 1.5 did not: replace it with KLink, or a
  wide radio will show WRONG BW at its PINGs.

## 2.4

- Fix: after a restart the heard list held the last station written to (from the settings), so
  in ALL the early stop took it for the whole group and WAIT went at the first ACK. The list
  now starts empty: only stations heard in this session count (and appear in TO:); the first
  message to everyone after a start waits the whole window. 32 bytes of code back.

## 2.3

- The status line's word - `MESSAGE` (blinking), `WAIT n`, `WRONG BW` - on every screen (chat,
  message view, settings), 2 pixels from the battery (in the middle it touched a 6-character
  `FROM:` capsule). Every screen redraws on the half-second blink for it. Made in the screens'
  shared library: 22 bytes of assets fewer than in the chat alone.
- tests/test_restart.js and KPing's tests/test_ping.js waited for 8 slots: made for the ACK wait
  and the 16 PONG slots (the apps were right; the tests failed now and then).
- Checked after 1.9-2.3 in the bench: every test; delivery direct, ONE, ALL and with noise
  against 2.2 (all delivered, repeats the same or fewer); late ACKs after the early stop counted
  right 6 of 6; ALL with 5 receivers 4.4 of 5 back; stack 612 bytes free; random keys, no fault.

## 2.2

- Fix: ALL, after the early stop (every station heard before sending had answered, WAIT goes)
  the ACKs still coming in were dropped, so DELIVERED [n] stayed short of the stations that had
  answered. They are counted now, until the next message goes. In the bench (5 receivers, 2-3 of
  them heard before): 2.1 counted right in 1 of 6 runs, 2.2 in 6 of 6.
- tests/test_settings.js: made for 16 slots and the settings opening at the top, and it now says
  ok / FAIL (since 2.0 it had printed wrong numbers without failing).

## 2.1

- Fix: settings, SOUND selected scrolled it above the screen (2.0's list is one item shorter).
- The settings open at their top (CALLSIGN), not where they were left.

## 2.0

- DELIVERY (ALL) ALL: receivers answer in 16 slots (was 8): with 4-6 receivers far fewer ACKs
  meet (5 receivers: 4.5 of 5 back on average in the bench, was 3.9). The sender waits up to
  13.5 s but stops as soon as every station it had heard before sending has answered. PONGs to
  KPing in 16 slots too.
- `WAIT n` in the middle of the status line: the seconds until a message may go again.
- Fix: message numbers go on from the last session (saved with each message sent) instead of a
  random start: after a restart a number could match an older message still in the others'
  history, which then took the new one for a repeat - not shown, but delivered.
- ONE: the window 7.4 s (the last slot, the receivers' tone and a wait behind another's ACK fit).
- The forced BANDWIDTH setting is gone (untried on radios; no room): the bandwidth is the VFO's,
  as with SMS for fun. `WRONG BW` stays.
- REPEATS shows `DISABLED` unless DELIVERY (ALL) is OFF.
- NAME is CALLSIGN again (settings, `[M] APPLY CALLSIGN`).
- Settings saved in a new layout (version 2): older settings are cleared once; the callsign comes
  back from the boot message.

## 1.9

- Fix (real radios: no sound): the firmware's play_tone switches the audio path on and plays at
  once, but the speaker amplifier needs about 60 ms; the 60 ms tones ended before it was on. The
  tone is now played as GMessenger plays its alert: the modem off, the audio path on, 60 ms,
  the tones (now 2 x 40 ms), the path off, the modem re-armed. SOUND OFF does nothing of this.
  In the bench (which now models the amplifier) the sound on or off makes no difference to
  delivery.
- Message view: the name (ONE) or the count (ALL) in a capsule at the right edge, the dots up to
  it; the names from the right, + rightmost.
- Settings: a dotted line under the statistics too.

## 1.8

- No tone when a message of yours is delivered (the check mark says it); the two low tones for a
  message received stay. 56 bytes of code back.
- `WRONG BW` is not set by PINGs (KPing does not mark its frames with the bandwidth).
- Checked against 1.4 in the bench (12 messages a scenario, several runs): direct, to everyone
  (ONE, ALL) with 3 receivers, and with FSK noise - every message delivered, the same number of
  repeats; ALL with 5 receivers: about 4 of 5 ACKs come back on average (random slots meet,
  as with GOGUFW's 6 slots).

## 1.7

- The hint row's ends swapped: the page capsule on the left under the history, the mode box
  (`ABC` / `abc` / `123`) on the right by the count.

## 1.6

- Hint row: `[M] OPEN` whenever a message is selected; `[M] APPLY [F] TO:?` while writing a new
  call and `[M] APPLY NAME` for the name (1.5 showed only `TO:?`); TO: closer to `[F]`; S1 and S2
  show `[S1] COPY` / `[S2] PASTE` a moment.
- Memory: the RX sequence no longer repeats the modem set-up, the key row through the library's
  capsule (same pixels).
- A message selected holds the keys: the hint row shows only `[M] OPEN`, digits, `*`, F and S1 / S2
  do nothing, the edit line shows its text or `WRITE...` without a cursor; back down (DOWN past
  the newest, or EXIT), writing goes on with a blinking cursor.
- Settings: `BANDWIDTH` before `SOUND`.
- Fix: the first try of a new message showed `1/0` a moment.

## 1.5

- `MESSAGE` (was NEW MESSAGE) blinks in the middle of the status line; `WRONG BW` shows there
  while frames come with the other bandwidth (each frame carries the sender's, flag 0x40).
- S1 copies the edit line, S2 pastes it; a message sent is copied, so S2 brings it back.
- Hint row: `[M] OPT` / `[M] SEE` / `[M] SEND`, `NAME:` while editing the name.
- History in pages of 5 (a new page starts at its top), no jump to "the last five". 35 messages
  (was 40): 1.5 needs more stack.
- Message view: `DELIVERED` / `NOT DELIVERED` / `NOT SENT` / `SENT`; to everyone the name (ONE) or
  the count (ALL) in a capsule, and for the last message the first four names in capsules
  (+ for more); the text one band lower.
- Settings: `NAME` first, `DELIVERY (ALL)`, `REPEATS`, `ANNOUNCE AT START`, `SOUND`, `LED`, new
  `BANDWIDTH` (VFO / WIDE / NARROW); the list scrolls; below a line the statistics `GOOD FRAMES`,
  `CRC ERRORS`, `NEVER ENDED` (16-bit).
- Sounds: two low tones (988 Hz) for a message, one short tone (1568 Hz) when delivered.
- ONE: a receiver waiting for its slot stays quiet only for another's ACK of the same message or
  a garbled frame (not for any frame); fewer repeats on a busy channel.
- Memory: the screens are blobs behind a shared helper library, linked without -fPIC and moved
  by the app at load (a list of their absolute words); packed text tables; the frequency text
  made once. Code 4028 of 4096, assets 3815 of 3840.

## 1.4

On the radios ACKs and PONGs were still unreliable while SMS for fun, between the same radios,
always gets its ACK. The modem is now driven exactly as SMS for fun drives it:
- the VFO's own filter: REG_43 is no longer set (1.3 set it narrow on both ends; SMS for fun never
  touches it, so a frame goes out and comes in with the same filter);
- 72-byte frames (36 words), the only length the BK4829's CRC check is right for, and that check
  instead of a software CRC;
- a 7-byte preamble; only the FIFO-almost-full and RX-finished interrupts (no sync interrupt);
- the modem set before tx_set_params, a full re-arm after every frame.
A frame that starts and never ends is dropped after 1.2 s. About 0.57 s on the air; ACK slots
0.76 s.
- The settings screen shows the frames heard since KChat opened: good / CRC bad / never ended
  (e.g. `12/3/1`), to tell on a radio what goes wrong.
- The code is padded with zeros to 4096 bytes in the .app: with 4008 bytes the radio refused
  it ("REINSTALL APP"), padded it starts (the cause is not known; 1.3 was 4096 by chance).
Not compatible on the air with 1.3 and earlier: update all radios. Both must use the same VFO
bandwidth (wide or narrow), as with SMS for fun.

## 1.3

- Fix (real radios: ACKs and PONGs mostly lost): tx_set_params writes the VFO's filter into
  REG_43 (25 kHz on a wide VFO) and KChat sent its frames that way, while it receives with the
  modem set to 12.5 kHz. A frame sent wide into a narrow receiver comes through distorted most of
  the time. The modem is now set again after tx_set_params (in the TX sequence, no code), as
  GMessenger does. The bench models the mismatch now.

## 1.2

- Fix: a new message showed the last one's try count a moment (`4/3` after `3/3 !`).
- No screen drawing and no battery sampling while a frame is coming in: the RX FIFO is read in
  the same loop, and a late read loses the frame.
- A retry waits while a frame is coming in: it may be the late ACK (1.1 could send the retry over
  it and see the green LED but no ACK).

## 1.1

On real radios messages sometimes passed but ACKs and PONGs often did not come back. Fixes from
what GMessenger learned on the radios and a new noise model in the bench:
- A sync with no end (noise matching the sync word) left the receiver "busy" for good, and a
  waiting ACK or PONG waited for it forever: such a frame is dropped after 0.9 s and the modem
  re-armed.
- After a good frame the modem is no longer fully re-armed (PrepareFSKReceive) but only its RX
  FIFO cleared: repeated full re-arms wear the BK4829's sync down until the app restarts. A bad
  frame, or a tone played, still gets the full re-arm.
- A 16-byte preamble (was 7): the receiver's bit sync settles better (0.49 s on the air).
- To everyone (ONE): a receiver stays quiet when another's frame ends, not when it starts (noise
  makes syncs too). ACK slots 0.7 s, the wait for a direct ACK 2 s.
Not compatible on the air with 1.0 and earlier in timing (the frames are the same): update all.

## 1.0

Audit fixes:
- A PING arriving while an ACK waited to go replaced the ACK (the sender then sent its message
  again): the ACK goes first now.
- Sending without a callsign (EXIT on the first run's field) is not possible: MENU opens the
  callsign field instead (other radios drop frames without a sender).
- A full history (40) made room by closing the settings if the first message was selected: only
  an open message view is closed now.
- The source's header describes the frame as it is (PING / PONG, CRC) and the blobs.

## 0.99

- Answers KPing's PING (type 4) with a PONG (type 5) in a random slot: its battery and the signal
  it heard the PING with. The HEARD screen became a separate app, KPing: KChat's 4 KiB of code
  and 3840 bytes of assets had no room for it.

## 0.98

- The status line: the frequency the radio is on (`434.500`) in a capsule on the left;
  `NEW MESSAGE` blinks in a capsule in the middle while unread.

## 0.97

- Fix (real radios): nothing appeared on the receiving radio although the frame arrived (its LED
  blinked). The BK4819's CRC flag (REG_0B bit 4) is only right for the 72-byte Aircopy frame and
  reports an error on good frames of any other length, so every frame was dropped. KChat's
  frame is now 50 bytes: the 48 as before and a software CRC-16 (CCITT), which is checked
  instead. Not compatible with 0.1-0.96 on the air. The bench now models the flag the same way.
  `tests/test_crc.js`.

## 0.96

- `*`: the hint row names the new mode a moment (`[*] UPPERCASE`, `LOWERCASE`, `NUMERIC`).
- MENU (send): `[M] SENDING...` in the hint row, drawn before the frame goes out.
- The status line says `KChat` (no version).
- The history is drawn by the app again, the rest of the chat screen stays a blob: the assets
  had reached the 3840-byte asset area. Blobs built smaller (flags, unused code dropped).
  Code 3812 of 4096 bytes, assets 3322 of 3840; the largest blob copy in the stack is 1.1 KB.

## 0.95

- Deleting with F: the hint row says `[F] DELETE` for a moment.
- Key 0's space is written out (`SPACE`) in the hint row.

## 0.94

- The status line shows the app's name and version (`KChat v0.94`) in a capsule; while a
  message is unread it takes turns with `NEW MESSAGE`.
- Hint row on an empty line: `[M] SET  [F] TO:ALL`.
- The hint row and the edit line one pixel higher: the small font's descenders (g p q y ,) were
  cut by the screen's last row.

## 0.93

- Fix: a 32-character text's closing NUL was written one byte past the frame buffer on the
  stack when sending.

## 0.92

- The dotted lines of the hint row are back to their 0.9 length.
- The status line: `NEW MESSAGE` in a blinking capsule on the left while unread, the battery.
- TO: moved to the hint row: `[F] TO:ALL` on an empty line, `TO:LZ2BB` while typing (the key's
  letters take its place while a letter is being chosen). MENU on an empty line still opens the
  settings.
- Key 0: space @ # ~ 0.

## 0.91

- Hint row: the dotted lines start 3 pixels after the hints (as the mode box to [F]), and right
  after the mode box when there are none.
- The edit line shows all 32 characters at once (4 pixels each), no scrolling; the cursor only
  while there is room.
- A long message of ours keeps room for its try counter (1/3) in the history.

## 0.9

- New messages: `NEW MESSAGE` blinks in the middle of the status line (instead of an envelope).
- Multi-tap: the hint row shows the key's letters (lowercase in `abc`) with the current one in
  a capsule.

## 0.8

- New messages: a blinking envelope in the middle of the status line (instead of `NEW n`).
- The cursor of the edit line blinks.
- Hint row: `[F] TO [MENU] SET` in capsules; the count's right end fixed at the dots' end;
  the page in a capsule; the dotted lines 2 pixels shorter at each end.
- Message view: icons of one size (7 x 5) for every state - envelope, hourglass (sending),
  check, bold `!` (no ACK), bold X (not sent), arrow (sent without ACK), solid arrow (direct
  message); a message to me only says `DIRECT MESSAGE`.

## 0.7

- Message view: every state has its icon (envelope, check, `!`, `X`, `-`); a message to me only
  says `TO YOU ONLY` with the solid arrow of the history; while sending, the try (`SENDING 1/3`).
- `NEW n` in the status line after the TO: capsule while messages are unread.
- Fix: the key that launched the app (MENU, still held) counted as a press on an empty line and
  opened the settings at every start.
- TO: turns round with F: ALL, ? (a call typed in), the heard stations, ALL again; on ? an
  empty line's F moves on.
- The first UP or DOWN selects the newest message; UP (K1: left) goes up, as in the menus.
- HELLO's text is `JOINED`.

## 0.6

- Settings (MENU on an empty line): ACK to everyone ONE / ALL / OFF, repeats without ACK 1-3,
  HELLO at start, beep, LED, callsign. Saved at once.
- ACK from all: every receiver answers in its own slot; the sender counts them (message view:
  `ACK LZ3CC+2`). No ACK: the message goes out 1-3 times, then `-` (SENT).
- HELLO at start (optional): a frame to everyone, shown by the others, not answered.
- LEDs: red while sending, green while a frame comes in, a short blink every 2 s while a
  message is unread (any key clears it).
- The try counter (`1/3`, `2/3`, `3/3`) instead of `...` while a message waits.
- Keys pressed while a frame goes out are queued (up to 4), not lost.
- Every screen (chat, message view, settings) is a code blob in the assets, run from a copy
  in the stack: 3212 of 4096 bytes of code used (884 free), 3.2 KB of assets.
- Frame type byte: flags 0x10 (every receiver answers) and 0x20 (no answer); type 3 HELLO.

## 0.5

- Fix: a message arriving (or one of ours being added) while a message was open in the
  message view reset the selection under it; the next screen read history entry 255, far
  outside RAM (emulator: read8 0x20006b65 at +0x340). The open message now stays selected,
  and is closed only if it was the oldest and drops out of a full history.
  `tests/test_read_rx.js`.

## 0.4

- History marks drawn from one small table: `>` received, `<` ours, a solid arrow for a
  message to me only (the small font's `@` hardly showed); on the right `...` waiting, a check,
  `!` no ACK, `X` not sent.
- 40 messages kept (8 pages of 5), in app_main's stack.
- The character count sits closer to the page box.

## 0.3

- New look after the photographed messenger: a dotted column after the history marks, the
  mode and page in boxes with dotted lines between them, free pixel rows around them, the
  text being written in the small font (29 characters in view) above the bottom edge.
- ACK mark: a drawn check instead of the small font's `*` (which looked like an x).
- Message view: FROM (received) or TO (ours) in the status capsule; the state on its own line
  below (an envelope before RECEIVED, a check before ACK) with dots to the edge; the text in the
  normal font wrapped at spaces; [MENU] REPLY and [EXIT] BACK. MENU replies (to the sender, or
  to our message's TO:), EXIT goes back.
- MENU opens a selected message before sending; the newest view always shows the last five.
- Code: 4080 of 4096 bytes (helpers merged, receive path leaner, compiler flags chosen again).

## 0.2

- Fix: in 123 mode the text had no length limit; typing on past 32 characters wrote outside
  the edit line and crashed the app (emulator: read8/write8 fault).
- 340 bytes of code freed (3756 of 4096 used, was 4096): the app's state moved from the
  overlay to app_main's stack with its byte fields first (Thumb byte loads reach offset 31
  only), and the compiler flags chosen again for this layout.

## 0.1 (first version, bench-tested)

- Own protocol: 48-byte frames with hardware CRC, 32-character text, 6-character calls.
- Messages to everyone (one ACK, random slots, quiet when another answers) and to one station (ACK at once).
- Two automatic resends with the same id; duplicates shown once and acknowledged again.
- Chat screen after the photographed messenger: marks `< @ > .. * ! X`, mode box, key hint, count, pages; message view with reply.
- TO: field from the heard stations; new calls typed in; callsign from the boot message or typed.
- Borrowed BK4819 registers restored on exit; keys pressed during TX kept.
