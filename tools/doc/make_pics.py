import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from annotate import annotate
S = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screens.json')))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = {}
# ---------------- KChat
P['kchat/chat'] = ('KChat - the chat', 'kchat_chat', [
 (14, 3, 'The frequency the radio is on. Every radio: the same frequency and the same bandwidth (W/N)', 'L'),
 (2, 11, '>  a message to everyone, received (FROM:TEXT)', 'L'),
 (2, 19, '<  sent by you to everyone (only the text)', 'L'),
 (2, 27, '<  sent by you to one station (TO:TEXT)', 'L'),
 (2, 35, 'Solid arrow: received, to you only', 'L'),
 (14, 52, 'The page of the history: 5 messages a page, the last 20 kept while KChat is open', 'L'),
 (8, 60, 'The edit line: what you are writing (up to 32 characters)', 'L'),
 (110, 3, 'Battery. To its left, when needed: MESSAGE (unread), WAIT n, WRONG BW', 'R'),
 (124, 19, 'The state of your message: a check = delivered (an ACK came); 1/3 = waiting, try 1 of 3; ! = not delivered; - = sent without answers (OFF)', 'R'),
 (60, 52, 'Hint row: what MENU does now - here SEND TO:LZ3CC', 'R'),
 (104, 52, 'Characters used of 32', 'R'),
 (121, 52, 'Typing mode: ABC, abc or 123 (* changes it)', 'R'),
])
P['kchat/typing'] = ('KChat - typing (multi-tap)', 'kchat_typing', [
 (21, 52, 'D: the key being pressed (here 3: D E F 3); the letter that will stay is in a capsule', 'L'),
 (24, 60, 'The cursor: press the same key again within 1 s for the next letter', 'L'),
 (40, 52, 'The key\'s letters, as a hint', 'R'),
 (104, 52, 'Characters used of 32', 'R'),
])
P['kchat/select'] = ('KChat - a message selected', 'kchat_select', [
 (60, 35, 'UP / DOWN selects a message (the first press: the newest). While one is selected, nothing is written', 'L'),
 (14, 52, 'MENU: OPEN the selected message', 'L'),
 (8, 60, 'The edit line keeps its text; DOWN past the newest (or EXIT) goes back to writing', 'R'),
])
P['kchat/wait'] = ('KChat - waiting for the answers (GROUP DELIVERY ALL)', 'kchat_wait_all', [
 (96, 3, 'WAIT n: seconds until the answers\' window ends; a new message can go after it', 'R'),
 (120, 35, '1/3: the first try; with no answer it is sent again (2/3, 3/3)', 'R'),
 (2, 11, 'The stations heard in this session (also the TO: list): ALL waits for each of them', 'L'),
])
P['kchat/view-received'] = ('KChat - a received message open', 'kchat_view_rx', [
 (14, 3, 'FROM: who sent it', 'L'),
 (4, 11, 'DIRECT MESSAGE: sent to you only (to everyone: RECEIVED)', 'L'),
 (10, 30, 'The text (32 characters at most)', 'L'),
 (12, 57, 'MENU: REPLY - its sender becomes TO:, back to writing', 'R'),
 (112, 57, 'EXIT: back to the chat', 'R'),
])
P['kchat/view-sent'] = ('KChat - your message to everyone, open (ALL)', 'kchat_view_tx', [
 (12, 3, 'TO: whom it went to (ALL = everyone)', 'L'),
 (6, 11, 'The state: DELIVERED, NOT DELIVERED, SENDING 1/3, SENT (OFF), NOT SENT (TX not allowed)', 'L'),
 (20, 34, 'The text', 'L'),
 (12, 57, 'MENU: RESEND - the text and its TO: back in the edit line; MENU sends it again', 'L'),
 (120, 11, 'How many stations answered (ALL); with ONE, who answered first', 'R'),
 (100, 19, 'The first four who answered (+ for more); your last message only', 'R'),
])
P['kchat/relay-chat'] = ('KChat - messages that came through a relay', 'kchat_relay_chat', [
 (124, 11, 'R: this message came through the relay (KRelay), not straight from its sender', 'R'),
 (30, 11, 'Through a relay KChat waits 3.5 s longer for answers; it forgets the relay 5 minutes after the last relayed frame', 'L'),
])
P['kchat/view-via'] = ('KChat - received through a relay', 'kchat_view_via', [
 (40, 11, 'RECEIVED VIA LZ0RL: the relay that carried it', 'R'),
 (14, 3, 'FROM: the station that wrote it', 'L'),
])
P['kchat/view-delivered-via'] = ('KChat - delivered through a relay', 'kchat_view_delivered_via', [
 (40, 11, 'DELIVERED VIA LZ0RL: the answer came through the relay', 'R'),
 (12, 57, 'MENU: RESEND (your own message)', 'L'),
])
P['kchat/resend'] = ('KChat - RESEND', 'kchat_resend', [
 (8, 60, 'The text of the opened message is back in the edit line ...', 'L'),
 (50, 52, '... with its TO:. Change it, or press MENU to send it again (a new message)', 'R'),
])
P['kchat/settings'] = ('KChat - settings (MENU on an empty line)', 'kchat_settings', [
 (40, 11, 'CALLSIGN: yours, up to 6 characters (from the boot message; MENU edits it)', 'L'),
 (40, 19, 'GROUP DELIVERY: how messages to everyone are answered - ONE, ALL or OFF', 'L'),
 (40, 27, 'REPEATS: 1-3 sends for OFF (DISABLED otherwise)', 'L'),
 (40, 35, 'SOUND: two short tones for a new message', 'R'),
 (40, 43, 'LED: red while sending, green while a frame comes in, a blink for unread', 'R'),
 (40, 51, 'CLEAR CHAT: empties the history (not while a message waits)', 'R'),
 (12, 57, 'MENU: the next value; UP / DOWN: choose; EXIT: back', 'L'),
])
P['kchat/settings-all'] = ('KChat - GROUP DELIVERY', 'kchat_settings_all', [
 (110, 19, 'ONE: one answer is enough (quick); ALL: every station answers and is counted (sure, more traffic); OFF: no answers, sent REPEATS times', 'R'),
])
P['kchat/settings-end'] = ('KChat - the statistics (the end of the settings)', 'kchat_settings_end', [
 (30, 27, 'GOOD FRAMES: frames received with a right CRC since KChat opened', 'L'),
 (30, 35, 'CRC ERRORS: frames spoilt (collisions, weak signal)', 'L'),
 (30, 43, 'NEVER ENDED: frames that stopped half-way (noise that looked like a start)', 'R'),
])
P['kchat/callsign'] = ('KChat - the first start without a callsign', 'kchat_callsign_typing', [
 (64, 24, 'SET CALLSIGN: asked at the first start, and when it is changed from SETTINGS (the history is hidden meanwhile)', 'L'),
 (60, 52, 'The key\'s letters while it is typed (multi-tap, * for 123; no space in a callsign). MENU applies and saves it, then SETTINGS; EXIT closes KChat (it cannot work without one)', 'R'),
 (8, 60, 'The callsign being typed (6 characters at most)', 'L'),
])
# ---------------- KLink
P['klink/list'] = ('KLink - the stations', 'klink_list', [
 (14, 11, 'The station (12 at most, 3 pages of 4)', 'L'),
 (32, 11, 'How long ago it was last heard', 'L'),
 (56, 11, 'Its battery, from its PONG (- not known yet)', 'L'),
 (81, 11, 'From me: how it heard my PING (from its PONG)', 'R'),
 (108, 11, 'To me: how I hear it (- heard only through a relay)', 'R'),
 (8, 57, 'F: the action - PING ALL, OPEN (MENU there pings that station), SETTINGS', 'L'),
 (60, 57, 'MENU (OK): do it', 'R'),
])
P['klink/wait'] = ('KLink - a PING to everyone', 'klink_pinging', [
 (80, 3, 'WAIT n: the answers (PONGs) come in 16 slots, 13.5 s (17 s with a relay); then the missing ones are asked once more, each on its own', 'R'),
 (40, 24, 'A row: a station that answered or was heard in the chat', 'L'),
 (97, 57, 'PINGING blinks while the PING goes out and its answers are awaited (in the middle on a station\'s page)', 'R'),
 (8, 57, 'The keys still work and show what F and MENU will do', 'L'),
])
P['klink/detail'] = ('KLink - one station', 'klink_detail', [
 (14, 3, 'The station', 'L'),
 (6, 11, 'From me: S units (S9 = -93 dBm, 6 dB a unit), dBm and a bar', 'L'),
 (6, 19, 'To me: the same, how I hear it', 'L'),
 (20, 27, 'BEST / WORST: from me / to me', 'L'),
 (20, 35, 'ANSWERED: PINGs it answered / PINGs it was asked, %', 'R'),
 (100, 35, 'Its battery', 'R'),
 (20, 43, 'HEARD: how long ago; FRAMES: how many came from it', 'R'),
 (12, 57, 'MENU: PING this station', 'L'),
])
P['klink/detail-via'] = ('KLink - a station heard only through a relay', 'klink_detail_via', [
 (8, 19, 'To me: - (what comes is the relay\'s signal, not the station\'s)', 'L'),
 (100, 19, 'VIA LZ0RL -120: the relay and how I hear it', 'R'),
])
P['klink/list-relay'] = ('KLink - with a relay', 'klink_list_relay', [
 (108, 11, '-: heard only through the relay (no signal "to me")', 'R'),
 (81, 11, 'From me: still known, from its PONG', 'R'),
])
P['klink/settings'] = ('KLink - settings', 'klink_settings', [
 (30, 11, 'CALLSIGN: yours (goes with every PING)', 'L'),
 (30, 19, 'AUTO PING: OFF, 15S, 30S, 1M, 2M, 5M (off at every start)', 'L'),
 (30, 27, 'ANSWER PINGS: answer other KLinks\' PINGs (ON) or stay silent', 'L'),
 (30, 35, 'LED: red sending, green receiving', 'R'),
 (30, 43, 'ORDER: LAST HEARD (newest on top) or FIRST HEARD (rows stay)', 'R'),
 (30, 51, 'CLEAR LIST: empties the list', 'R'),
])
P['klink/settings-end'] = ('KLink - the statistics', 'klink_settings_end', [
 (30, 27, 'GOOD FRAMES / CRC ERRORS / NEVER ENDED: as in KChat', 'R'),
])
P['klink/callsign'] = ('KLink - the first start without a callsign', 'klink_callsign_typing', [
 (60, 52, 'The keys as in KChat (no space). MENU applies; EXIT closes KLink (it cannot PING without one)', 'R'),
])
# ---------------- KRelay
P['krelay/main'] = ('KRelay - the main screen', 'krelay_main', [
 (54, 3, '((o)) blinking: relaying (none when OFF / LOW BAT / TX LIMIT)', 'L'),
 (84, 3, 'RELAY, OFF, LOW BAT (under MIN BATTERY) or TX LIMIT (the minute\'s share used up)', 'R'),
 (20, 20, 'The last 4 relayed: from > to, what (MSG ACK PING PONG), how long ago', 'L'),
 (10, 45, 'RELAYED: frames sent again (past 999: 1K ... 65K)', 'L'),
 (70, 45, 'DROPPED: not relayed (a repeat within 1.5 s, queue full, too late, TX not allowed)', 'R'),
 (116, 45, 'TX: the last minute\'s share on the air', 'R'),
 (8, 57, 'F: STATIONS / SETTINGS; MENU: OK', 'L'),
])
P['krelay/stations'] = ('KRelay - the stations it relays for', 'krelay_stations', [
 (14, 11, 'The station', 'L'),
 (32, 11, 'Last heard', 'L'),
 (70, 11, 'Frames relayed for it', 'R'),
 (115, 11, 'How the relay hears it (dBm)', 'R'),
 (104, 57, 'EXIT: back (the page arrows, when there are more stations, at the left)', 'R'),
])
P['krelay/settings'] = ('KRelay - settings', 'krelay_settings', [
 (30, 11, 'CALLSIGN: the relay\'s (goes in every copy: "VIA ...")', 'L'),
 (30, 19, 'RELAY: SLOT 1 (0.2-0.5 s), SLOT 2 (0.9-1.2 s), OFF', 'L'),
 (30, 27, 'MIN BATTERY: OFF, 20/30/40 % - stops below, restarts 5 % over', 'L'),
 (30, 35, 'TX LIMIT: OFF, 20/40/60 % of a minute on the air', 'R'),
 (30, 43, 'LED: red sending, green receiving', 'R'),
 (30, 51, 'SCREEN: ON RELAY (lit at each relayed frame) or KEYS ONLY; dark after the radio\'s backlight time', 'R'),
])
P['krelay/settings-end'] = ('KRelay - the statistics', 'krelay_settings_end', [
 (30, 27, 'GOOD FRAMES / CRC ERRORS / NEVER ENDED: what it heard', 'R'),
])
P['krelay/off'] = ('KRelay - RELAY OFF', 'krelay_off', [
 (100, 3, 'OFF: nothing relayed; no ((o))', 'R'),
])
P['krelay/callsign'] = ('KRelay - the first start without a callsign', 'krelay_callsign_typing', [
 (100, 3, 'OFF until it has a callsign', 'R'),
 (60, 52, 'The keys as in KChat (no space). MENU applies; EXIT closes KRelay (it cannot relay without one)', 'R'),
])
for name, (title, key, notes) in P.items():
    app, pic = name.split('/')
    annotate(S[key], notes, os.path.join(ROOT, app, 'docs', pic + '.png'), title)
print(len(P), 'pictures')

# each app's plain screen (docs/screen.png: the first picture of its README)
from annotate import screen
for app, key in (('kchat', 'kchat_typing'), ('klink', 'klink_list'), ('krelay', 'krelay_main')):
    screen(S[key]).save(os.path.join(ROOT, app, 'docs', 'screen.png'))

# the three apps side by side, for the repository's README (docs/images/suite.png), from each app's plain screen
def suite():
    from PIL import Image, ImageDraw, ImageFont
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    ims = [Image.open(os.path.join(root, a, 'docs', 'screen.png')).convert('RGB') for a in ('kchat', 'klink', 'krelay')]
    gap, top = 24, 46
    out = Image.new('RGB', (sum(i.width for i in ims) + gap * 4, max(i.height for i in ims) + top + gap), 'white')
    d = ImageDraw.Draw(out)
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
    except OSError: font = ImageFont.load_default()
    x = gap
    for name, im in zip(('KChat', 'KLink', 'KRelay'), ims):
        w = d.textlength(name, font=font); d.text((x + (im.width - w) / 2, 10), name, fill=(20, 20, 20), font=font)
        out.paste(im, (x, top)); x += im.width + gap
    os.makedirs(os.path.join(root, 'docs', 'images'), exist_ok=True)
    out.save(os.path.join(root, 'docs', 'images', 'suite.png'))
suite()
