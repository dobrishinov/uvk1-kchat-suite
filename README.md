# KChat suite

[![Build](https://github.com/dobrishinov/uvk1-kchat-suite/actions/workflows/build.yml/badge.svg)](https://github.com/dobrishinov/uvk1-kchat-suite/actions/workflows/build.yml)

Text messages, link checks and a relay between Quansheng **UV-K1** and **UV-K5 V3** radios running
the [F4HWN firmware](https://github.com/armel/uv-k1-k5v3-firmware-custom). Three overlay apps that
share one frame format on one simplex frequency:

![KChat, KLink, KRelay](docs/images/suite.png)

**Try them without radios:** open the [UV-K1 app bench online](https://dobrishinov.github.io/uvk1-app-bench/), add KChat, KLink and KRelay from
Apps -> Add an app -> Community (or install the `.app` files from Releases), one browser tab per radio: the tabs share one air.

| App | For | Read |
|---|---|---|
| [**KChat**](kchat/) 3.4 | Messages of up to 32 characters to everyone or to one station, with delivery reports | [kchat/README.md](kchat/README.md) |
| [**KLink**](klink/) 2.3 | Who is around: the signal both ways, batteries, how often each one answers | [klink/README.md](klink/README.md) |
| [**KRelay**](krelay/) 1.4 | A radio on a high spot that repeats every frame once, so two groups out of each other's reach can talk | [krelay/README.md](krelay/README.md) |

**The manual** - every screen, key and setting, the protocol, all the timings, set-ups for 2 to 10
radios, strategies, limits, troubleshooting and testing: [English](docs/MANUAL.md) ·
[Български](docs/MANUAL.bg.md).

## Quick start

1. Download `KChat.app`, `KLink.app` and `KRelay.app` from the
   [Releases](https://github.com/dobrishinov/uvk1-kchat-suite/releases).
2. Install them with UV Studio on every radio (F4HWN with App API level 3+).
3. Every radio: the same simplex frequency (no TX offset), the same bandwidth (W/N), its callsign in
   the boot message (CHIRP: *Message Line 1*) or typed in at the first start.
4. Open KChat and write. Open KLink to see who is around. Put a radio with KRelay on a hill when two
   groups cannot hear each other.

## Which settings for which net (short)

| Net | KChat GROUP DELIVERY | Notes |
|---|---|---|
| 2-8 radios, all in reach | **ALL** (you see who got each message) | 9-10 radios: ONE, or ALL at a calm pace |
| Two groups through a relay, 2-4 radios | **ALL** | |
| Two groups through a relay, 6-10 radios | **ONE**; **OFF** (REPEATS 2-3) for announcements | |
| Anything important | a message **to one station** | always acknowledged |
| KLink in a chatting net | AUTO PING 2M or slower | with 6+ radios PING ALL 2-3 times at the start |
| Everyone hears everyone | **no relay** | a relay there doubles the traffic and confirms less |
| Two relays in reach of the same stations | SLOT 1 and SLOT 2 | never the same slot; a second relay is for stations the first does not reach |

The tables behind these (2-10 radios, with and without a relay) are in
[the manual, section 8](docs/MANUAL.md#8-setting-up-a-net-2-to-10-radios).

## Status

KChat 1.4 and 2.x were used on real radios (13 of 13 messages; six radios), and release 6 has been
tried on radios too; more trials over time. The relay releases (KChat 3.x, KLink 1.8+, KRelay) are
tested in the
[UV-K1 app bench](https://github.com/dobrishinov/uvk1-app-bench) - the emulator that runs these
`.app` files on the real firmware, several radios on one air - with 127 runs of 2-10 radios and
random-key tests without a fault. Reports from real radios are welcome.

**Release 6** (KChat 3.4, KLink 2.3, KRelay 1.4) comes from a final check of release 5 and one fault
seen on a radio: KChat 3.0-3.3 opened from the Apps menu could leave the radio without icons and texts
until a restart (it ran over the firmware's stack). **Do not use KChat 3.0-3.3 on radios; update.** What
else changed, and why: [the manual, section 14](docs/MANUAL.md#14-release-6-what-changed-and-why).

## Repository

| Folder | What |
|---|---|
| `kchat/`, `klink/`, `krelay/` | each app: source, `build.sh`, `README.md` (the user's page), `NOTES.md` (the developer's notes: memory, layout), `CHANGELOG.md`, `docs/` (pictures), `tests/` |
| `docs/` | the manual (EN, BG) and shared pictures |
| `tools/ci.sh` | the key tests, as the CI runs them |
| `HANDOFF.md` | everything needed to go on with the work (also in a new session) |

**Build:** `arm-none-eabi-gcc` (13.2 tested), Python 3, bash: `cd kchat && ./build.sh` (and the
same for `klink`, `krelay`). **Test:** clone the [bench](https://github.com/dobrishinov/uvk1-app-bench)
next to this repository and run `tools/ci.sh` (Node.js 18+).

## License

Apache License 2.0 - see [LICENSE](LICENSE) and [NOTICE](NOTICE).
