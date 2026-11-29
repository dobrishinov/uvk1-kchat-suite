# KChat suite - the manual

KChat 3.4, KLink 2.3, KRelay 1.4 (release 6) - text messages, link checks and a relay between Quansheng
UV-K1 / UV-K5 V3 radios running the F4HWN firmware. ([Български](MANUAL.bg.md))

This manual explains everything: what each app is for, every screen, key and setting, what goes
on the air and when, how long each app waits and why, how to set up nets of 2 to 10 radios with or
without a relay, what the limits are, and how to test it all in the emulator.

**Contents**

1. [The three apps](#1-the-three-apps)
2. [Before you start](#2-before-you-start)
3. [KChat - text messages](#3-kchat---text-messages)
4. [KLink - who is around, and how well](#4-klink---who-is-around-and-how-well)
5. [KRelay - a relay on a high spot](#5-krelay---a-relay-on-a-high-spot)
6. [How it works on the air](#6-how-it-works-on-the-air)
7. [All the waits and timings](#7-all-the-waits-and-timings)
8. [Setting up a net: 2 to 10 radios](#8-setting-up-a-net-2-to-10-radios)
9. [Strategies for real situations](#9-strategies-for-real-situations)
10. [Limits](#10-limits)
11. [Troubleshooting](#11-troubleshooting)
12. [Testing it in the emulator](#12-testing-it-in-the-emulator)
13. [Building from source](#13-building-from-source)
14. [Release 6: what changed and why](#14-release-6-what-changed-and-why)

---

## 1. The three apps

| App | What it is for | Transmits |
|---|---|---|
| **KChat** | Text messages (up to 32 characters) to everyone or to one station, with delivery reports | Your messages; answers (ACK) to messages; answers (PONG) to KLink's PINGs |
| **KLink** | A list of the stations around: how well you hear each one and how well it hears you, its battery, how often it answers | PINGs (yours, and AUTO PING); answers (PONG) to other KLinks' PINGs |
| **KRelay** | A radio left on a high spot that repeats every frame it hears **once**, so two groups that cannot hear each other can talk | Copies of the frames it hears (never its own messages) |

All three are **overlay apps** for the F4HWN firmware: you install them with UV Studio and start
them from the radio's Apps menu. A radio sends and receives only **while the app is open**. All
three use the same frames on the same frequency, so they work together: KLink sees KChat
stations, KChat answers KLink's PINGs, KRelay repeats both.

Every frame starts with `K3`. Radios with older versions (KChat 2.8 / KLink 1.7, frames `KC`) do
not take part: **update every radio**.

## 2. Before you start

**You need**

- A Quansheng UV-K1 or UV-K5 V3 with the F4HWN firmware that runs overlay apps (App API level 3 or
  newer; developed on F4HWN Fusion v7.0.0, App API level 4).
- UV Studio to install `.app` files.

**Install**

1. Take `KChat.app`, `KLink.app` and (for a relay) `KRelay.app` from the Releases page.
2. In UV Studio open Apps, connect the radio, install each `.app` from a local file.
3. On the radio: the Apps menu (`F`, then `7`), select the app, `MENU`.

**Prepare every radio the same way**

| What | Why |
|---|---|
| The same **simplex frequency** (VFO or a channel), FM | The apps use the frequency the radio is on |
| The same **bandwidth** (W/N in the radio's menu) | Frames sent with the other filter are distorted; the apps show `WRONG BW` when they hear one |
| A **callsign** in the boot message (CHIRP: *Message Line 1*), up to 6 characters | Every frame carries it; without one the app asks for it at the first start |
| No tone squelch needed; keep the squelch normal | The apps read the modem directly |

**The callsign.** Each app takes the callsign from the radio's boot message. With none, it shows
a callsign screen at the first start: type it (multi-tap, see 3.2), `MENU` applies it and saves
it (an empty field stays), and the app goes to its SETTINGS; `EXIT` there **closes the app**: none of them
can work without a callsign, and none answers anything until it has one. The callsign can be changed later
in each app's settings (`CALLSIGN`); it takes the keys of 3.2 in capitals, but **no space**.

**A frequency.** Choose one that is free and that your licence allows for data. All radios of the
net stay on it; the apps never change it.

---

## 3. KChat - text messages

### 3.1 The chat screen

![The chat screen](../kchat/docs/chat.png)

| Part | Meaning |
|---|---|
| Top left | The frequency the radio is on |
| Top right | The battery; to its left `MESSAGE` (blinking: an unread message, until a key is pressed), `WAIT n` (seconds until the answers' window ends) or `WRONG BW` (frames come with the other bandwidth) |
| History | The last messages, newest at the bottom, 5 a page, 20 kept while KChat is open (35 up to 3.3: see section 14) |
| `>` | A message to everyone, received - shown as `FROM:TEXT` |
| solid arrow | A message to you only, received |
| `<` | Your message - to everyone only the text, to one station `TO:TEXT` |
| Right of a row | Your message's state: a check = delivered; `1/3` = waiting, try 1 of 3; `!` = not delivered after all tries; `-` = sent without answers (GROUP DELIVERY OFF); `X` = transmitting was not allowed (TX lock, battery); `R` on a received row = it came through a relay |
| Page capsule | `1/1`, `2/3` ...: the page of the history |
| Hint row | What `MENU` does now (`[M] OPT [F] TO:ALL` on an empty line, `[M] SEND TO:ALL` while writing, `[M] OPEN` with a message selected) |
| `n/32` | Characters used |
| `ABC` box | The typing mode: `ABC`, `abc` or `123` |
| Bottom line | The edit line |

### 3.2 Writing (multi-tap)

![Typing](../kchat/docs/typing.png)

- Each digit key has letters, as on a phone: `2` ABC, `3` DEF, `4` GHI, `5` JKL, `6` MNO, `7`
  PQRS, `8` TUV, `9` WXYZ, `1` `. , ? ! / -`, `0` a space and `@ # ~`; each key ends with its digit.
  While you press a key, the hint row shows its letters, the current one in a capsule. (A callsign
  takes the same keys, in capitals, but no space: section 14.)
- Press the **same key again within 1 second** for the next letter. After 1 second the letter
  stays and the next press starts a new one.
- `*` turns the mode: `ABC` (capitals), `abc` (small letters), `123` (digits: one press, one
  digit). The hint row names the mode for a moment.
- `F` deletes the last character (the hint row says `DELETE` a moment).
- The line holds 32 characters.

### 3.3 Sending: to everyone or to one station

- **To whom:** on an **empty** line `F` turns `TO:` round: `ALL` (everyone), `?` (a field to type
  a callsign not heard yet), then the stations heard since KChat started (chat stations only; KLink
  radios are left out), then `ALL` again. The hint row shows the current `TO:`.
- **Send:** `MENU` (or `PTT`) sends the line to the `TO:` shown.
- After sending, `WAIT n` counts down the answers' window; a new message can go when it ends.

### 3.4 Reading: selecting and opening messages

![A message selected](../kchat/docs/select.png)

- `UP` / `DOWN` select a message (the first press selects the newest; `UP` goes to older ones).
  While a message is selected the keys do not write; the hint row shows `[M] OPEN`.
- `MENU` opens it. `DOWN` past the newest, or `EXIT`, goes back to writing.

![A received message](../kchat/docs/view-received.png)

**A received message:** `FROM:` the sender; `RECEIVED` (to everyone) or `DIRECT MESSAGE` (to you
only); the text. `MENU` = `REPLY`: the sender becomes `TO:` and you are back on the edit line.

![Your message](../kchat/docs/view-sent.png)

**Your message:** `TO:` (or `TO:ALL`); the state: `DELIVERED`, `NOT DELIVERED`, `SENDING 1/3`,
`SENT` (OFF, no answers expected), `NOT SENT` (transmitting not allowed). To everyone: with ALL,
how many answered (a number in a capsule) and the first four names (`+` for more) - for your last
message; with ONE, who answered first. `MENU` = `RESEND`:

![RESEND](../kchat/docs/resend.png)

**RESEND** puts the message's text and its `TO:` back on the edit line. Change it if you want and
`MENU` sends it again - as a new message (a new number).

**Through a relay:** a received row shows `R`, and the view `RECEIVED VIA <relay>`; your message
shows `DELIVERED VIA <relay>` when its answer came through the relay.

![Through a relay](../kchat/docs/relay-chat.png) ![Received via](../kchat/docs/view-via.png)

### 3.5 Settings

![Settings](../kchat/docs/settings.png)

`MENU` on an **empty line** (nothing selected) opens the settings. `UP` / `DOWN` choose, `MENU`
changes the value (or edits / does the item), `EXIT` goes back. Everything is saved at once and
kept over a power-off.

| Setting | Values | Default | What it does |
|---|---|---|---|
| `CALLSIGN` | up to 6 characters | from the boot message | `MENU` puts it on the edit line; type, `MENU` applies (an empty one is not applied) |
| `GROUP DELIVERY` | `ONE` / `ALL` / `OFF` | `ONE` | How messages **to everyone** are answered (below). Messages to one station are always answered |
| `REPEATS` | `1` / `2` / `3` | `1` | With `OFF`: how many times a message to everyone is sent. `DISABLED` with ONE and ALL |
| `SOUND` | `ON` / `OFF` | `ON` | Two short tones for a new message |
| `LED` | `ON` / `OFF` | `ON` | Red while sending, green while a frame comes in, a short blink every 2 s while a message is unread |
| `CLEAR CHAT` | (an action) | - | Empties the history (not while a message waits for its answers) |

![GROUP DELIVERY](../kchat/docs/settings-all.png)

**GROUP DELIVERY - which to choose**

| | `ONE` | `ALL` | `OFF` |
|---|---|---|---|
| Who answers | the first that picks the earliest slot; the others stay quiet when they hear it | every station that got it | nobody |
| What you see | a check and who answered | a check, how many answered and the first four names | `-` (sent) |
| Wait | up to 7.4 s (10.9 s through a relay) | up to 13.5 s (17 s), less once everyone answered | 1.2 s between repeats (4.7 s through a relay) |
| Traffic | the message + 1 answer | the message + one answer per station | the message REPEATS times |
| Best for | quick talk, bigger groups | small groups where you must know who got it | announcements, big groups, the least traffic |

![Statistics](../kchat/docs/settings-end.png)

**Statistics** (below the dotted line, since KChat opened): `GOOD FRAMES` (received with a right
CRC), `CRC ERRORS` (spoilt: collisions, a weak signal), `NEVER ENDED` (a frame that stopped half-way:
noise that looked like a start). Rising CRC ERRORS mean collisions or a weak link.

### 3.6 Keys - all of them

| Key | Chat, writing | Chat, a message selected | Message open | Settings | Callsign / TO field |
|---|---|---|---|---|---|
| `0`-`9` | multi-tap | - | - | - | multi-tap (ABC / 123) |
| `*` | mode ABC / abc / 123 | - | - | - | mode ABC / 123 |
| `F` | delete; on an empty line: next `TO:` | - | - | - | delete |
| `UP` / `DOWN` | select a message | older / newer; DOWN past the newest: back to writing | - | choose | - |
| `MENU` | send; empty line: settings | open | REPLY / RESEND | change / do | apply |
| `PTT` | send | open | - | - | apply |
| `EXIT` | quit KChat (empty line) | leave the selection | back | back | leave the field (no callsign yet: quit) |

Keys pressed while KChat transmits (about 0.6 s) are kept (up to 4) and done after it.

### 3.7 Sound and LEDs

- **Sound:** two short tones (988 Hz, 40 ms) for a new message. The receiver is off for about
  0.2 s while they play (the speaker needs 60 ms to wake). `SOUND OFF` removes them.
- **LEDs:** red while sending; green while a frame comes in; a short green blink every 2 s while a
  message is unread (any key clears it). `LED OFF` removes them.

### 3.8 What KChat keeps

| Kept over a power-off | Lost when KChat closes |
|---|---|
| Callsign, GROUP DELIVERY, REPEATS, SOUND, LED; the last message number (so a restart never reuses a number the others still remember) | The history, the heard list (TO: choices), the statistics, the relay it knew |

---

## 4. KLink - who is around, and how well

### 4.1 The station list

![The station list](../klink/docs/list.png)

| Column | Meaning |
|---|---|
| station | the callsign (12 stations at most: 3 pages of 4, arrows at the bottom right; in KRelay's STATIONS at the bottom left) |
| how long ago | since it was last heard (`7S`, `2M`, `1H`: seconds, minutes, hours) |
| battery | its battery in %, from its last PONG (`-` not known yet: heard only in the chat) |
| ↑ from me | how it heard **my** PING, in dBm (from its PONG) |
| ↓ to me | how **I** hear it, in dBm (`-` heard only through a relay: what comes then is the relay's signal) |

A station appears when it answers a PING or is heard in the chat. `ORDER` decides the order
(LAST HEARD on top, or FIRST HEARD: rows stay where they are, a new station goes to the end).

**Keys:** `F` turns the action round - `PING ALL`, `OPEN` (the selected station's detail, where `MENU`
sends a PING to it alone), `SETTINGS`; `MENU` (OK) does it. `UP` / `DOWN` select a station. `EXIT` quits.

### 4.2 PING ALL and the follow-ups

![PING ALL](../klink/docs/wait.png)

1. `PING ALL` sends one PING to everyone. Every station (KChat and KLink with ANSWER PINGS on)
   answers with a PONG in one of **16 slots of 0.76 s**: `WAIT 13` counts down 13.5 s (17 s once a
   relay is known). The wait ends early once every listed station has answered.
2. Then the **follow-ups**: each listed station that did not answer is asked once more on its own
   (PING to one station: it answers at once; 2.5 s each, 6 s through a relay). A station silent for three
   rounds in a row is left out of these until it is heard again (a PING to everyone still reaches it).
3. A PONG carries the other station's battery and how it heard your PING.
While a PING goes out and the answers are awaited, a `PINGING` capsule blinks at the right of the bottom
row (on a station's page, in the middle of it); the keys keep working, and the row still shows what `F` and
`MENU` will do.

**Why the first PING finds only part of a big group.** With 6+ stations several PONGs often fall
into the same slot and are lost. KLink can ask again only stations it **already knows**; at the
first PING after starting it knows none. Press `PING ALL` two or three times: each round adds the
stations found before, and the follow-ups bring the rest (bench, no relay: 6 stations 80 % -> 100 %
by the 4th PING; 10 stations 37 % -> 96 %).

### 4.3 One station in detail

![Detail](../klink/docs/detail.png)

| Line | Meaning |
|---|---|
| top left | the station |
| ↑ | **from me**: S units (IARU: S9 = -93 dBm, 6 dB a unit), dBm and a 10-part bar |
| ↓ | **to me**: the same, how I hear it |
| `BEST` / `WORST` | the best / worst values seen, from me / to me |
| `ANSWERED n/m %` | PINGs it answered / PINGs it was asked |
| battery | from its last PONG |
| `HEARD 8S AGO` | when it was last heard; `n FRAMES` how many frames came from it |

`MENU` PINGs this station; `EXIT` goes back.

![Heard only through a relay](../klink/docs/detail-via.png)

**A station heard only through a relay** shows `-` for "to me" and, on that row, `VIA <relay>
<-dBm>`: how well you hear the relay.

### 4.4 AUTO PING

`AUTO PING` (settings) sends a PING ALL on its own every 15 s, 30 s, 1 min, 2 min or 5 min (plus
0-4 s more at random, so two KLinks do not stay in step: the countdown on the status line may
start up to 4 s above the interval). It is **off at every start**. When another
KLink sends a PING to everyone, AUTO PING waits until those answers are over (a radio holds one
answer at a time). In a net where people chat, use **2M or slower**: every PING brings up to 16
answers.

### 4.5 Settings

![KLink settings](../klink/docs/settings.png)

| Setting | Values | Default | What it does |
|---|---|---|---|
| `CALLSIGN` | up to 6 characters | from the boot message | goes with every PING; edited as in KChat, `[M] APPLY CALLSIGN` |
| `AUTO PING` | OFF, 15S, 30S, 1M, 2M, 5M | OFF (at every start) | a PING ALL at that pace |
| `ANSWER PINGS` | ON / OFF | ON | answer other KLinks' PINGs (KChat always answers) |
| `LED` | ON / OFF | ON | red sending, green receiving |
| `ORDER` | LAST HEARD / FIRST HEARD | LAST HEARD | the list's order |
| `CLEAR LIST` | (an action) | - | empties the list |

Below them the same statistics as KChat (GOOD FRAMES, CRC ERRORS, NEVER ENDED).

### 4.6 Status line

The frequency on the left; by the battery `WAIT n` (the answers' window), `AUTO P n` (seconds to
the next AUTO PING, `m:ss` above a minute), `[AP]` before WAIT while AUTO PING is on, `WRONG BW`.

---

## 5. KRelay - a relay on a high spot

### 5.1 What it does

A radio with KRelay open, left on a hill or a roof that both groups reach, repeats every KChat
and KLink frame it hears **directly**, **once**, on the same frequency:

- It marks the copy as relayed and adds its callsign, so the receivers know (`R`, `VIA ...`).
- It **never repeats a relayed frame**: one hop only, no loops between relays.
- It waits a random pause by its **SLOT** (SLOT 1: 0.2-0.5 s, SLOT 2: 0.9-1.2 s) and never starts
  over a frame coming in (listen before talk).
- A **message or PING to one station** waits 0.9 s more, so the addressee's instant answer goes
  first; when that answer is heard, the copy is dropped (the addressee has it).
- An answer marked **"heard directly"** (by KChat 3.1+ / KLink 1.9+) is not repeated: the station
  it answers hears it anyway.
- The same frame within 1.5 s is not repeated twice (a sender's retry, 2 s or later, is).
- Up to 4 frames wait in a queue; one that cannot go within 3 s is dropped (too late to help).

### 5.2 The main screen

![KRelay main](../krelay/docs/main.png)

| Part | Meaning |
|---|---|
| `((o))` | blinking while it relays (none when OFF, LOW BAT or TX LIMIT) |
| `RELAY` / `OFF` / `LOW BAT` / `TX LIMIT` | relaying; switched off; under MIN BATTERY; the minute's share used up |
| `RELAYED n` | frames sent again |
| `DROPPED n` | frames not relayed: a repeat within 1.5 s, the queue full, too late |
| `TX n%` | the last minute's share on the air |
| last 4 rows | `from > to`, what (`MSG`, `ACK`, `PING`, `PONG`), how long ago |

`F` turns the action (STATIONS / SETTINGS), `MENU` does it.

![Stations](../krelay/docs/stations.png)

**STATIONS:** the stations it relays for - how long ago, frames relayed, how it hears them (dBm);
3 pages of 4.

### 5.3 Settings

![KRelay settings](../krelay/docs/settings.png)

| Setting | Values | Default | What it does |
|---|---|---|---|
| `CALLSIGN` | up to 6 characters | from the boot message | goes in every copy (`VIA ...`) |
| `RELAY` | `SLOT 1` / `SLOT 2` / `OFF` | SLOT 1 | the pause before a copy; OFF stops relaying |
| `MIN BATTERY` | OFF, 20 %, 30 %, 40 % | OFF | below it the relay stops (`LOW BAT`); it starts again 5 % above |
| `TX LIMIT` | OFF, 20 %, 40 %, 60 % | OFF | the most of each minute it may transmit (`TX LIMIT` while over) |
| `LED` | ON / OFF | ON | red sending, green receiving |
| `SCREEN` | ON RELAY / KEYS ONLY | ON RELAY | ON RELAY: lit at every relayed frame; KEYS ONLY: lit only by a key. Either way it goes dark after the radio's own backlight time (menu `BackLt`): with the radio's backlight always on, it stays on |

Below them: GOOD FRAMES, CRC ERRORS, NEVER ENDED. The receiver is restarted after 2 minutes
without a frame (a safety net).

### 5.4 Placing a relay

- High and clear: both groups must hear it well. Check with KLink from each side (`VIA <relay>
  -dBm` in the detail).
- One relay: `SLOT 1`. **Two relays that hear the same stations: one SLOT 1, the other SLOT 2** -
  on the same slot their copies meet and are lost (bench: 14 % instead of 87 %).
- More than two relays in reach of the same stations: not supported.
- A chain (A - R1 - R2 - B, B heard only by R2) does not work: one hop only.
- Left alone for hours: `MIN BATTERY 30%`, `TX LIMIT 40%`, `SCREEN KEYS ONLY` (and a backlight time
  set on the radio).

---

## 6. How it works on the air

### 6.1 The frame

Every frame is **72 bytes** (36 words) at 1200 baud FSK, about **0.57 s** on the air, sent with the
BK4819's modem the way "SMS for fun" drives it (the VFO's own filter, the modem's CRC, a 7-byte
preamble).

| Bytes | Content |
|---|---|
| 0-1 | `K3` |
| 2 | type (low 4 bits) + flags (high 4 bits) |
| 3 | message number (id) |
| 4-9 | from (callsign) |
| 10-15 | to (callsign; zeros = everyone) |
| 16-47 | text (32 characters); a PONG: 16 = battery % + 1, 17 = -dBm + 1 |
| 48 | 1 = relayed (set by KRelay) |
| 49-54 | the relay's callsign |
| 55-71 | zeros |

| Type | Name | Sent by |
|---|---|---|
| 1 | TEXT | KChat |
| 2 | ACK | KChat (the answer to a message) |
| 3 | - | not used (an announcement of KChat 1.x-2.x) |
| 4 | PING | KLink |
| 5 | PONG | KChat, KLink (the answer to a PING) |

| Flag | Meaning |
|---|---|
| 0x10 | every receiver answers (ALL) |
| 0x20 | no answer (OFF, and PINGs' PONGs) |
| 0x40 | sent with a 25 kHz filter (receivers compare: `WRONG BW`) |
| 0x80 | on an ACK / PONG: "heard directly" - a relay does not repeat it |

### 6.2 Who answers what

| Frame | Answer |
|---|---|
| KChat message to **one station** | that station, an ACK at once (0.15 s) |
| KChat message to everyone, **ONE** | each receiver picks one of 8 slots (0.76 s); it stays quiet if it hears another's ACK for the same message (up to 3.3 also at a spoilt frame: section 14) |
| KChat message to everyone, **ALL** | every receiver, in one of 16 slots |
| KChat message to everyone, **OFF** | nobody |
| KLink PING to everyone | every KChat and every KLink with ANSWER PINGS on: a PONG in one of 16 slots |
| KLink PING to one station | that station, a PONG at once |

- A receiver shows a message **once**: a repeat (same sender, same number) is recognised and
  answered again but not shown again.
- A **relayed copy** of a message already received directly gets no second ACK. A message received
  **only** through the relay is answered again when its sender repeats it (its ACK was lost).
- An answer waits while a frame comes in (100 ms steps): it never starts over another frame.
- A radio holds **one** pending answer at a time; a PING that comes while an answer waits gets none.
- The first ACK to a message heard directly, and a PONG to a PING to everyone heard directly,
  carry the "heard directly" mark. An ACK to a repeat and a PONG to a PING to one station do not,
  so a relay carries them when the sender cannot hear the answerer directly (a one-way link).

### 6.3 Repeats

- A message that gets no answer is sent again **twice** (3 tries: `1/3`, `2/3`, `3/3`), with the
  same number. After the third, `!` (not delivered).
- **ALL through a relay:** if a station heard before has not answered, the message is sent **once
  more** (a far station may have missed it).
- **OFF:** the message goes REPEATS times (1-3), 1.2 s apart (4.7 s once a relay is known).

### 6.4 The relay seen from KChat and KLink

- A relay is "known" from the first relayed frame heard (your own message coming back counts).
  From then on every wait is **3.5 s longer** (a frame and its answer each pass the relay once,
  up to 1.8 s each way).
- It is **forgotten 5 minutes** after the last relayed frame: a relay switched off no longer slows
  the waits.

### 6.5 Noise

A false start on noise brings no data; after **200 ms** without data the receiver restarts at once
(`NEVER ENDED` counts these). Two frames that start within about 0.1 s of each other spoil each
other (both lost) unless one is much stronger.

---

## 7. All the waits and timings

| Situation | Wait | Through a relay |
|---|---|---|
| A frame on the air | 0.57 s | the copy: + 0.2-0.5 s (SLOT 1) or 0.9-1.2 s (SLOT 2) + 0.57 s |
| ACK / PONG to one station | starts 0.15 s after the frame | - |
| One answer slot | 0.76 s | - |
| KChat, message to one station | the answer window **2.0 s** | **5.5 s** |
| KChat, to everyone, ONE | 8 slots, window **7.4 s** | **10.9 s** |
| KChat, to everyone, ALL | 16 slots, window **13.5 s** (ends early once all heard stations answered) | **17 s**; + one more round if a station is missing |
| KChat, to everyone, OFF | **1.2 s** between repeats | **4.7 s** |
| KChat, tries | 3 (1 + 2 repeats) | 3 (ALL: + 1 if a station is missing) |
| KChat, multi-tap | a letter settles after **1 s** | - |
| KChat, unread blink | every **2 s** | - |
| KLink, PING ALL | 16 slots, window **13.5 s** | **17 s** |
| KLink, PING one / each follow-up | **2.5 s** | **6.0 s** |
| KLink, AUTO PING | 15 s - 5 min + 0-4 s random | - |
| KRelay, a message / PING to one station | + 0.9 s before the copy | - |
| KRelay, the same frame again | not before **1.5 s** | - |
| KRelay, a frame that cannot go | dropped after **3 s** | - |
| KRelay, the receiver restarted | after **2 min** of silence | - |
| Relay known by KChat / KLink | until **5 min** after the last relayed frame | - |
| Noise (a false start) | the receiver restarts after **200 ms** | - |

**Worst cases** (all three tries, no answer at all; each try is ~0.6 s on the air plus its window):
a message to one station ~8 s (~18 s through a relay); ONE ~24 s (~35 s); ALL ~42 s (~53 s, and
~18 s more for the extra round through a relay).

---

## 8. Setting up a net: 2 to 10 radios

The numbers below come from the bench (127 runs with release 6, in the emulator v26): every radio writes about every 2 minutes for 4
minutes; "delivered" counts each message at each other station; "confirmed" is how many of the
sender's messages showed the check. They are models: the radios decide.

### 8.1 Everyone hears everyone (no relay)

| Radios | ONE delivered / confirmed | ALL delivered / confirmed (frames a message) | OFF x2 delivered |
|---|---|---|---|
| 2-4 | 100 % / 100 % | 100 % / 100 % (2-3.5) | 100 % |
| 6 | 100 % / 100 % | 100 % / 100 % (5.5) | 100 % |
| 8 | 100 % / 100 % | 97 % / 96 % (7.0) | 97 % |
| 10 | 100 % / 98 % | 97 % / 95 % (7.7) | 97 % |

Up to release 5 ONE confirmed 95 %, 86 % and 71 % with 6, 8 and 10 radios (section 14).

### 8.2 Two groups through one relay

| Radios (both sides) | ONE delivered / confirmed | ALL delivered (frames) | OFF x2 delivered |
|---|---|---|---|
| 4 | 92 % / 100 % | 96 % (6.1) | 90 % |
| 6 | 87 % / 100 % | 80 % (8.5) | 92 % |
| 8 | 92 % / 97 % | 90 % (10.6) | 96 % |
| 10 | 92 % / 96 % | 79 % (11.4) | 88 % |

Two relays that hear the same stations (8 radios, ONE): SLOT 1 + SLOT 2: 87 % to the other side;
both on SLOT 1: 14 %. A second relay over the same two sides only adds traffic (6 radios, ONE: 92 %
delivered and 7.3 frames a message, against 95 % and 4.9 with one relay).

**A relay that everyone hears** makes a net worse than no relay (6 radios):

| | No relay | With a relay everyone hears |
|---|---|---|
| ONE: delivered / confirmed (frames a message) | 100 % / 100 % (2.8) | 98 % / 98 % (4.3) |
| ALL: delivered / confirmed (frames a message) | 100 % / 100 % (5.5) | 94 % / 94 % (9.4), every message sent twice |

### 8.3 KLink's PING ALL (1 KLink + the rest KChat): answered after the follow-ups

| Radios | 1st PING | 2nd | 3rd | 4th |
|---|---|---|---|---|
| 2-4, no relay | 100 % | 100 % | 100 % | 100 % |
| 6, no relay | 80 % | 87 % | 93 % | 100 % |
| 8, no relay | 52 % | 81 % | 95 % | 100 % |
| 10, no relay | 37 % | 63 % | 81 % | 96 % |
| 6, through a relay (two sides) | 60 % | 93 % | 93 % | 87 % |
| 10, through a relay (two sides) | 52 % | 70 % | 78 % | 89 % |

### 8.4 Which settings

| Net | GROUP DELIVERY | Pace | Notes |
|---|---|---|---|
| 2-4, no relay | **ALL** | a message a minute each is fine | you see who got each message |
| 5-8, no relay | **ALL** (or ONE) | every 1-2 min each | ALL: full reports; ONE: less traffic |
| 9-10, no relay | **ONE**, ALL at a calm pace | every 2-3 min each | ONE: one answer a message; ALL: up to nine |
| Everyone hears everyone | **no relay** | - | a relay there doubles the traffic |
| 2-4, through a relay | **ALL** | every 1-2 min | |
| 6-10, through a relay | **ONE**; **OFF** (REPEATS 2-3) for announcements | every 2-3 min | ALL fills the air through a relay |
| Anything important | a message **to one station** | - | 6 of 6 in every case on the bench |
| KLink in a chatting net | manual PINGs or AUTO PING **2M+** | - | press PING ALL 2-3 times at the start with 6+ stations |
| A relay | `SLOT 1`; a second one `SLOT 2` | - | `MIN BATTERY 30%`, `TX LIMIT 40%`, `SCREEN KEYS ONLY` when alone |

**The basic rule:** the air carries one frame at a time. Every answer is a frame. The more radios,
the fewer messages each one should send, and the fewer answers each message should ask for.

## 9. Strategies for real situations

**A hike or an event, everyone in sight (2-6 radios).** No relay. `GROUP DELIVERY ALL`: after each
message you see who got it. Important things to one station.

**A search team with a base (5-10 radios, one base on a hill).** The base runs KRelay (SLOT 1,
MIN BATTERY 30 %, SCREEN KEYS ONLY) - or a separate radio does it next to the base. Teams use `ONE`
for talk, messages **to the base's callsign** for reports (each is acknowledged). The base uses
`OFF` with REPEATS 2 for announcements to all.

**A valley and a ridge (two groups that cannot hear each other).** A relay on the ridge. Check with
KLink from both sides that the relay is heard (`VIA <relay> -dBm`). 2-4 radios: ALL; more: ONE.

**Two relays to cover a long line.** Only if each group hears at least one relay directly - and the
two relays must be on **different slots**. A message crosses one relay only.

**A net with a net control.** The control station uses `OFF` (REPEATS 2) for calls to all and
messages to one station for replies; the others use `ONE` and keep it short.

**Checking the links before you rely on them.** KLink: PING ALL two or three times; open each
station: `ANSWERED` near 100 % and both arrows above about -110 dBm mean a good link. A station
`-` for "to me" is heard only through the relay.

**When the battery matters.** The receiver is on all the time while an app is open. Close the app
when you do not need it; on a relay use MIN BATTERY. (How long a battery lasts: still to be
measured on a radio.)

## 10. Limits

- **One frequency, one frame at a time.** Two stations that cannot hear each other can transmit at
  once; where their frames meet, both are lost. Listening before talking helps only between
  stations that hear each other.
- **One hop.** A relay never repeats a relayed frame; a chain of relays does not work.
- **The app must be open.** A radio with the app closed hears nothing; no messages are stored for
  it (KRelay does not store and forward).
- **History in memory.** KChat keeps 20 messages while open; they are lost when it closes.
- **32 characters a message, 6-character callsigns, 12 stations in KLink / KRelay lists.**
- **The first PING after starting KLink** finds only part of a group of 6+ (PONGs colliding in 16
  slots, unknown stations not asked again): ping again.
- **ONE in big groups:** a message can arrive while its answer is lost (`!` though delivered): 2-4 % of
  the messages with 10 radios in the emulator (about 30 % up to release 5).
- **Same callsign on two radios:** they ignore each other's frames.
- **Different bandwidth:** frames are distorted (`WRONG BW`).
- **Memory:** KChat uses 4092 of its 4096 bytes of code and 3839 of 3840 of assets; new features need something removed.
- **Bench-tested:** releases 3-6 (relay) are tested in the emulator; check on your radios.

## 11. Troubleshooting

| You see | Likely | Do |
|---|---|---|
| `WRONG BW` | a radio on the other bandwidth | the same W/N everywhere |
| Nothing arrives | the app not open on the other radio; another frequency | open the app; check the frequency |
| `!` on a message to one station | out of reach, or the app closed there | move, wait, try through a relay |
| `!` on a message to everyone (ONE) | the answers collided; it may have arrived | ask, or use ALL in small groups |
| ALL: the count is short of the group | collisions; a big group; a fast pace | ONE or OFF; write less often |
| `1/3`, `2/3` often | answers lost (collisions, a one-way link) | fewer stations answering (ONE), check the link with KLink |
| KLink shows 2-3 of 6 after the first PING | PONGs collided, unknown stations not asked again | PING ALL again (2-3 times) |
| KLink `↓ -` for a station | heard only through the relay | normal; `VIA <relay>` in its detail |
| The other side hears little through the relay | the relay is low; two relays on one slot | a higher spot; SLOT 1 / SLOT 2 |
| CRC ERRORS rising | collisions or a weak signal | fewer messages; better antennas |
| NEVER ENDED rising | noise starting frames | another frequency |
| `LOW BAT` / `TX LIMIT` on the relay | its limits reached | charge; a higher TX LIMIT |
| The app closes at the first start | EXIT on the callsign screen | type a callsign and press MENU |

## 12. Testing it in the emulator

The **UV-K1 app bench** ([uvk1-app-bench](https://github.com/dobrishinov/uvk1-app-bench)) runs the
real `.app` files on the real firmware in a browser, several radios on one shared air.

**By hand (browser):**

1. Open the bench online (https://dobrishinov.github.io/uvk1-app-bench/) or `radio-emulator-v29.html` in Chrome or Edge.
2. Each radio is a tab of its own: open several (Radio 1, 2, ...); they share one air.
3. In each: Apps tab, **Add an app** -> Community -> KChat (or KLink / KRelay) -> Install (or install the `.app` file), start it.
4. Radio tab: a different callsign on each; the same VFO frequency and bandwidth.
5. Write, PING, relay - watch the air (Air tab), the LEDs, the screens.
6. Keep the radios' tabs visible (not stacked behind each other): browsers slow down hidden tabs,
   and a slowed radio answers late or misses frames.
7. FSK noise (Radio tab) adds false starts, to see the noise handling.

Who hears whom cannot be set in the browser (every tab hears every tab); groups that cannot hear
each other are tested with the scripts below.

**With the test scripts (Node.js, headless):** clone this repository and the bench side by side
(`uvk1-kchat-suite/` and `uvk1-app-bench/`), or set `WEB=<bench>/web`.

| Script | What it checks |
|---|---|
| `kchat/tests/golden.js check tests/golden-3.4.json` | 14 scenarios: every frame and screen as recorded (for changes that must not change behaviour) |
| `kchat/tests/test_net.js 3 [one]`, `test_features.js`, `test_settings.js`, `test_crc.js`, `test_restart.js`, `test_full.js`, `test_noise.js [ping]`, `test_leds.js`, `test_ack_stats.js N M`, `test_read_rx.js` | KChat's parts |
| `klink/tests/test_klink.js`, `test_interop.js`, `test_first_ping.js`, `test_edges.js`, `test_auto_two.js`, `test_settings.js`, `test_matrix.js` | KLink, with KChat |
| `krelay/tests/test_krelay.js` | KRelay's settings, limits, random keys |
| `krelay/tests/test_relay.js` | frames per message through the relay |
| `krelay/tests/test_direct.js` | messages / PINGs to one station: neighbours, across the relay, one-way; SLOT 1 and 2 |
| `krelay/tests/test_asym.js` | a one-way link carried by the relay |
| `krelay/tests/test_off.js [repeats]` | OFF through the relay |
| `krelay/tests/test_forget.js` | the relay switched off: forgotten after 5 minutes |
| `krelay/tests/test_nocall.js` | no callsign: EXIT closes each app |
| `krelay/tests/test_pingall.js` | KLink PING ALL: no relay, relay in reach, two sides |
| `krelay/tests/test_big.js one\|two\|same\|small\|mixed\|ping` | many radios, one or two relays |
| `krelay/tests/test_nets.js` + `run_matrix.py` | the matrix of 2-10 radios (section 8) |

## 13. Building from source

`arm-none-eabi-gcc` (13.2 tested), Python 3 and bash. In each app's folder `./build.sh` writes the
`.app` (KChat.app, KLink.app, KRelay.app); the same source always gives the same file. The code
is padded to 4096 bytes on purpose (the firmware refused one shorter app: see the issue about it).

## 14. Release 6: what changed and why

Release 6 (KChat 3.4, KLink 2.3, KRelay 1.4) comes from a final check of release 5: the code read through,
simulations of many situations, and one fault seen on a radio. Releases 2-5 talk to it (same frames).

**The fault on radios (fixed).** KChat 3.0-3.3 opened from the Apps menu could leave the whole radio
without icons and texts until a restart. An app runs on the firmware's stack, of which the firmware has
already used 0.7-0.8 KiB; KChat's own use ran over the end and overwrote the place where the firmware
keeps the address of its fonts and icons. KChat now keeps **20 messages** (35 before); KLink's and KRelay's
screens are loaded in two parts. Left at the deepest point, opened from the Apps menu: KChat 364 bytes,
KLink 756, KRelay 772 (keep 240 for the firmware's interrupts). The emulator (v26) now starts apps where
the firmware does and stops one that goes over.

| Change | Apps | What it is |
|---|---|---|
| ONE: a garbled frame no longer cancels a waiting answer | KChat | When the two earliest answers met, everyone else stayed quiet and the sender had to send again. In the emulator, 6 radios: 1.47 → 1.06 sendings a message; 10 radios: shown delivered 70% → 96%. On radios the stronger of two answers is often heard: now and then one answer more goes out |
| No answers without a callsign | KChat, KLink, KRelay | A radio left at the callsign prompt answered with an empty callsign and silenced the others' answers in ONE |
| KRelay asks the radio before it transmits | KRelay | It sent copies even where the radio does not allow transmitting (TX lock, battery) |
| Message numbers reserved 16 at a time | KChat | A switch-off with the app open after a long run brought back an old number: the next messages were taken for repeats (not shown, yet acknowledged) |
| The callsign is saved as it is entered | KChat | Before: only with the next message or EXIT |
| The callsign field the same in the three apps | all | Keys `0`: `@ # ~ 0`, `1`: `. , ? ! / - 1`, letters as always; **no space**; MENU applies (an empty field stays), EXIT leaves it unchanged; then SETTINGS. KChat asks `SET CALLSIGN` on an empty screen |
| `ABC` / `abc` / `123` for a moment after `*` | all | Instead of the long words (room for the above) |
| A station silent for three rounds is not asked on its own any more | KLink | It cost a PING (and a relay's copy) every round for good; a PING to everyone still reaches it, and any frame from it counts again |
| A blinking `PINGING` in the bottom row while a PING goes out and its answers are awaited (KLink 2.3) | KLink | The row still shows the keys; `WAIT n` from the press |
| Ages in hours | KLink, KRelay | `2H` after an hour (was `135M`) |
| The count of answers remembers 8 names | KChat | ALL through a relay could count a station twice past the fourth |
| KRelay: `OFF` without a callsign; STATIONS opens at its top, `[EXIT] BACK` at the right; the main screen: the last relayed on top, the counts in three capsules under them (past 999: 1K-65K) | KRelay | |

**Still as it was (know it):**
- **A relay that everyone hears makes things worse** (ALL: twice the sendings). Use a relay only when some
  stations do not hear each other; two relays only when each reaches stations the other does not.
- **A radio holds one waiting answer.** In ALL the count is exact only if nobody else writes in the
  next 13 seconds. ALL for announcements, ONE for a conversation.
- **The VFO must have no TX offset** (a channel set up for a repeater): the radio would hear the net and
  transmit elsewhere. No app warns yet. A CTCSS / DCS tone on the VFO: not tested.
