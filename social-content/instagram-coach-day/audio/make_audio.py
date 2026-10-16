#!/usr/bin/env python3
"""
Original score + sound design for the reel, synthesized from scratch (no samples, no licensed music).
Reads scene/narration timing from src/timeline.json and writes:
  public/audio/bed.wav    – music + SFX mix (used by the Remotion composition)
  audio/stems/music.wav   – music only
  audio/stems/sfx.wav     – sound effects only
Music is ducked ~11 dB inside every narration window so a voice recorded on top sits clearly.

  python3 audio/make_audio.py
"""
import json
import os
import wave

import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, 'src', 'timeline.json'), encoding='utf-8'))
SR = 48000
DUR = TL['duration']
N = int(DUR * SR)
SC = TL['scenes']
rng = np.random.default_rng(1405)

music = np.zeros((N, 2))
sfx = np.zeros((N, 2))


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def place(buf, x, at, gain=1.0, pan=0.0):
    """Mix mono/stereo clip x into buf at time `at` (s) with equal-power pan (-1..1)."""
    i = int(at * SR)
    if i >= len(buf):
        return
    if x.ndim == 1:
        a = np.pi / 4 * (pan + 1)
        x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)
    n = min(len(x), len(buf) - i)
    if i < 0:
        x = x[-i:]
        i = 0
        n = min(len(x), len(buf))
    buf[i : i + n] += x[:n] * gain


def env(n, a=0.005, r=0.2):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    tt = np.arange(n) / SR
    return e * np.exp(-tt / max(r, 1e-4))


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc / (SR / 2), 0.99), 'low')
    return signal.lfilter(b, a, x, axis=0)


def hp(x, fc, order=2):
    b, a = signal.butter(order, min(fc / (SR / 2), 0.99), 'high')
    return signal.lfilter(b, a, x, axis=0)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], 'band')
    return signal.lfilter(b, a, x, axis=0)


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments
def kick(g=1.0):
    t = t_(0.45)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * g + rng.normal(0, 1, len(t)) * np.exp(-t * 300) * 0.15


def snare(g=1.0):
    t = t_(0.25)
    n = bp(rng.normal(0, 1, len(t)), 1200, 7000) * np.exp(-t * 22)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return (n * 0.9 + tone) * g


def hat(g=1.0, open_=False):
    t = t_(0.18 if open_ else 0.05)
    return hp(rng.normal(0, 1, len(t)), 7000) * np.exp(-t * (18 if open_ else 90)) * g


def pluck(m, dur=0.35, g=1.0, bright=1.0):
    """Marimba-ish pluck — the playful comedic motif."""
    t = t_(dur)
    f = note(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 40) + 0.15 * np.sin(2 * np.pi * f * 2 * t)
    return x * env(len(t), 0.002, 0.12) * g


def bass(m, dur, g=1.0):
    t = t_(dur)
    f = note(m)
    x = signal.sawtooth(2 * np.pi * f * t) * 0.6 + np.sin(2 * np.pi * f * t)
    x = lp(x, 420)
    e = np.minimum(1, t / 0.01) * np.exp(-t * 2.2)
    e[-int(0.02 * SR) :] *= np.linspace(1, 0, int(0.02 * SR))
    return x * e * g


def pad(ms, dur, g=1.0, fc=1400):
    t = t_(dur)
    x = np.zeros(len(t))
    for m in ms:
        for d in (-0.08, 0.0, 0.07):
            x += signal.sawtooth(2 * np.pi * note(m + d) * t + rng.uniform(0, 6))
    x = lp(x / (len(ms) * 3), fc)
    a = np.minimum(1, t / 0.35)
    r = np.minimum(1, (dur - t) / 0.4)
    return x * a * np.clip(r, 0, 1) * g


def stab(ms, g=1.0):
    t = t_(0.5)
    x = sum(signal.square(2 * np.pi * note(m) * t, 0.3) for m in ms) / len(ms)
    return lp(x, 2600) * env(len(t), 0.003, 0.09) * g


# ---------------------------------------------------------------- sound effects
def ping(kind=0, g=1.0):
    """Generic notification chimes (original two-tone designs, not any platform's sound)."""
    seqs = [[88, 95], [84, 91, 96], [93, 88], [79, 86], [91, 91]]
    out = np.zeros(int(0.5 * SR))
    for k, m in enumerate(seqs[kind % len(seqs)]):
        t = t_(0.35)
        x = (np.sin(2 * np.pi * note(m) * t) + 0.25 * np.sin(2 * np.pi * note(m) * 2.01 * t)) * env(len(t), 0.002, 0.09)
        i = int(k * 0.075 * SR)
        out[i : i + len(x)] += x[: len(out) - i]
    return out * g


def buzz(dur=0.5, g=1.0):
    t = t_(dur)
    x = signal.square(2 * np.pi * 150 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
    x = lp(x, 900)
    gate = (np.sin(2 * np.pi * 7 * t) > -0.2).astype(float)
    return x * gate * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.03) * g


def whoosh(dur=0.45, up=True, g=1.0):
    t = t_(dur)
    n = rng.normal(0, 1, len(t))
    bands = [bp(n, 250, 900), bp(n, 900, 2600), bp(n, 2600, 8000)]
    k = t / dur if up else 1 - t / dur
    w = [np.clip(1 - k * 2, 0, 1), 1 - np.abs(k * 2 - 1), np.clip(k * 2 - 1, 0, 1)]
    out = sum(bd * wt for bd, wt in zip(bands, w))
    e = np.sin(np.pi * t / dur) ** 2
    return out * e * g * 1.6


def impact(g=1.0):
    t = t_(1.4)
    f = 32 + 60 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    crack = lp(rng.normal(0, 1, len(t)), 2500) * np.exp(-t * 14) * 0.6
    return (sub + crack) * g


def riser(dur, g=1.0):
    t = t_(dur)
    f = 200 * (2 ** (3.5 * t / dur))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    n = hp(rng.normal(0, 1, len(t)), 2000) * 0.5
    return (tone + n) * (t / dur) ** 2 * g


def tick(g=1.0, hi=True):
    t = t_(0.04)
    return bp(rng.normal(0, 1, len(t)), 2500 if hi else 1500, 6000) * np.exp(-t * 160) * g


def zap(g=1.0):
    t = t_(0.35)
    f = 3000 * np.exp(-t * 14) + 60
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + rng.normal(0, 1, len(t)) * 0.2) * np.exp(-t * 9) * g


def rewind(dur, g=1.0):
    t = t_(dur)
    out = np.zeros(len(t))
    for k in range(int(dur * 9)):
        c = t_(0.11)
        f = 2400 - 1800 * (c / 0.11)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(c))
        i = int(k / 9 * SR)
        out[i : i + len(c)] += x[: len(out) - i]
    out += lp(rng.normal(0, 1, len(t)), 3000) * 0.25
    return out * np.minimum(1, t / 0.1) * g


def chime_logo(g=1.0):
    """Sonic logo: three rising notes + low hit (brand resolution)."""
    out = np.zeros(int(2.2 * SR))
    for k, m in enumerate([72, 76, 79, 84]):
        t = t_(1.6)
        x = (np.sin(2 * np.pi * note(m) * t) + 0.3 * np.sin(2 * np.pi * note(m) * 3 * t) * np.exp(-t * 8)) * env(len(t), 0.003, 0.5 if k == 3 else 0.25)
        i = int(k * 0.11 * SR)
        out[i : i + len(x)] += x[: len(out) - i] * (1.2 if k == 3 else 0.8)
    return out * g


# ---------------------------------------------------------------- score
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT


def groove(start, end, prog, intensity=1.0, major=False):
    """Sneaky comedic groove: kick/snare/hats + staccato bass + marimba motif."""
    nb = int((end - start) / BEAT)
    motif_minor = [0, 3, 7, 3, 10, 7, 3, -2]
    motif_major = [0, 4, 7, 12, 7, 4, 9, 7]
    for b in range(nb):
        at = start + b * BEAT
        bar = int(b // 4)
        root = prog[bar % len(prog)]
        place(music, kick(0.9), at, 1.0)
        if b % 2 == 1:
            place(music, snare(0.55 * intensity), at, 1.0, 0.1)
        for h in range(2):
            place(music, hat(0.22 * intensity, open_=(h == 1 and b % 4 == 3)), at + h * BEAT / 2, 1.0, 0.35)
        # staccato bass on 1 and the "and" of 2
        place(music, bass(root - 12, BEAT * 0.45, 0.55), at, 1.0)
        if b % 4 == 1:
            place(music, bass(root - 12 + 7, BEAT * 0.3, 0.4), at + BEAT / 2, 1.0)
        # motif in 8ths
        mot = motif_major if major else motif_minor
        for e in range(2):
            idx = (b * 2 + e) % 8
            if intensity < 0.8 and idx % 2 == 1:
                continue
            place(music, pluck(root + 12 + mot[idx], 0.3, 0.22 * intensity), at + e * BEAT / 2, 1.0, -0.3 if e else 0.3)


A, F, Cn, G, D, E = 57, 53, 60, 55, 50, 52
s0, s1 = SC['hook'][0] + 0.8, SC['freeze'][0]
# chaos sections — the groove tightens as the day gets worse
groove(s0, SC['programs'][0], [A, F, Cn, G], 0.75)
groove(SC['programs'][0], SC['admin'][0], [A, F, D, E], 0.9)
groove(SC['admin'][0], s1, [A, A + 1, A, A + 1], 1.1)
place(music, pad([57, 60, 64], SC['admin'][0] - s0, 0.12, 900), s0)
place(music, pad([57, 61, 64], s1 - SC['admin'][0], 0.16, 1800), SC['admin'][0])
place(sfx, riser(3.0, 0.35), s1 - 3.0)

# tape-stop: last 0.5 s of the chaos music pitched down to a halt
ts = int(s1 * SR)
seg = music[ts - int(0.05 * SR) : ts + int(0.6 * SR)].copy()
idx = np.cumsum(np.linspace(1, 0.05, len(seg)))
idx = idx[idx < len(seg) - 1].astype(int)
music[ts:] = 0
place(music, seg[idx] * np.linspace(1, 0, len(idx))[:, None], s1)

# freeze: awkward silence with a clock
fz0, fz1 = SC['freeze']
for k in range(int((fz1 - fz0 - 0.4) / 0.5)):
    place(sfx, tick(0.18, k % 2 == 0), fz0 + 0.4 + k * 0.5, 1.0, -0.2)
place(music, pad([45, 52], fz1 - fz0 - 0.6, 0.07, 400), fz0 + 0.5)

# twist: CRT zap → silence → low drone → rewind
tw0, tw1 = SC['twist']
place(sfx, zap(0.5), tw0)
place(music, pad([40, 47, 52], tw1 - tw0 - 2.0, 0.09, 500), tw0 + 2.0)
place(sfx, impact(0.35), tw0 + 2.1)  # soft thud under «من درباره‌ی گوریل…»
place(sfx, rewind(1.5, 0.16), tw0 + 3.55)

# reveal: full major groove + build + sonic logo
rv0, rv1 = SC['reveal']
place(sfx, impact(0.9), rv0)
place(sfx, whoosh(0.5, True, 0.5), rv0 - 0.35)
groove(rv0, rv1 - 1.6, [F, G, Cn, A], 1.0, major=True)
place(music, pad([60, 64, 67, 72], rv1 - rv0 - 1.2, 0.16, 2600), rv0)
logo_t = rv0 + 146 / 30
place(sfx, chime_logo(0.45), logo_t)
place(sfx, impact(0.55), logo_t)
place(music, stab([60, 64, 67, 72], 0.4), rv1 - 1.6)
place(music, pad([48, 55, 60, 64, 67], 1.6, 0.18, 1500), rv1 - 1.6)

# ---------------------------------------------------------------- scene SFX (frame-accurate to the picture)
def S(name, local_frame):
    return SC[name][0] + local_frame / 30

# hook: notification burst accelerating into the bass hit
for k in range(16):
    at = 0.0 + 0.75 * (1 - (1 - k / 16) ** 1.6)
    place(sfx, ping(k, 0.05), at, 1.0, rng.uniform(-0.8, 0.8))
place(sfx, buzz(0.7, 0.06), 0.0)
place(sfx, lp(impact(1.0), 160) * 1.3, 23 / 30)  # sub only: keeps the hit, leaves room for the first line
place(sfx, whoosh(0.4, False, 0.1), 13 / 30)
# morning
place(sfx, whoosh(0.35, True, 0.4), S('morning', 0) - 0.15)
for k in range(4):
    place(sfx, np.sin(2 * np.pi * 1760 * t_(0.09)) * np.hanning(int(0.09 * SR)) * 0.3, S('morning', 10) + k * 0.24, 1.0, 0.3)
place(sfx, buzz(2.6, 0.32), S('morning', 40))
for i, fr in enumerate([52, 62, 72, 82, 94, 104]):
    place(sfx, ping(i, 0.26), S('morning', fr), 1.0, -0.5 if i % 2 == 0 else 0.5)
for i, fr in enumerate([123, 133, 143]):
    place(sfx, impact(0.25), S('morning', fr))
    place(sfx, ping(i + 1, 0.35), S('morning', fr))
# programs
for fr in [0, 66, 132]:
    place(sfx, whoosh(0.3, True, 0.35), S('programs', fr) - 0.05)
for k in range(5):
    place(sfx, tick(0.15), S('programs', 24 + k * 5), 1.0, rng.uniform(-0.6, 0.6))
place(sfx, ping(3, 0.3), S('programs', 44))
place(sfx, impact(0.7), S('programs', 138))
place(sfx, ping(1, 0.35), S('programs', 138))
# messages
for i, fr in enumerate([6, 28, 50]):
    place(sfx, whoosh(0.3, True, 0.3), S('messages', fr) - 0.15, 1.0, [0.7, -0.7, 0][i])
    place(sfx, ping(i, 0.33), S('messages', fr), 1.0, [0.6, -0.6, 0][i])
for k in range(12):
    place(sfx, ping(k, 0.24), S('messages', 70 + k * 5), 1.0, rng.uniform(-0.7, 0.7))
place(sfx, whoosh(0.25, False, 0.35), S('messages', 128))
for k in range(8):
    place(sfx, tick(0.12), S('messages', 140 + k * 2), 1.0, 0.2)  # typing
for fr in [156, 168, 178]:
    place(sfx, ping(2, 0.3), S('messages', fr))
# admin
place(sfx, whoosh(0.35, True, 0.35), S('admin', 2))
for k in range(5):
    place(sfx, whoosh(0.18, True, 0.15), S('admin', 30 + k * 4), 1.0, 0.6)
place(sfx, whoosh(0.4, True, 0.45), S('admin', 60))
place(sfx, ping(3, 0.35), S('admin', 100))
place(sfx, ping(0, 0.3), S('admin', 106))
for fr in [132, 168, 176]:
    place(sfx, impact(0.35), S('admin', fr))
place(sfx, buzz(1.5, 0.22), S('admin', 140))
# reveal: debris sucked in, screen changes
for k in range(6):
    place(sfx, whoosh(0.25, False, 0.2), S('reveal', 6 + k * 2), 1.0, rng.uniform(-0.6, 0.6))
for fr in [28, 66, 102]:
    place(sfx, whoosh(0.22, True, 0.25), S('reveal', fr) - 0.1)
    place(sfx, tick(0.2), S('reveal', fr))
place(sfx, whoosh(0.4, False, 0.35), S('reveal', 134))

# ---------------------------------------------------------------- duck music under narration, mix, master
duck = np.ones(N)
for l in TL['narration']:
    a, b = l['start'] - 0.12, l['end'] + 0.1
    ia, ib = int(a * SR), int(b * SR)
    duck[ia:ib] = 10 ** (-11 / 20)
duck = signal.lfilter([0.002], [1, -0.998], duck)  # ~10 ms smoothing
duck = np.clip(duck, 10 ** (-11 / 20), 1)
music *= duck[:, None]
music = lp(music, 14000)
sfx = hp(sfx, 30)

# keep notification/impact peaks out of the voice's way a little too
sfx_duck = 1 - (1 - duck) * 0.7
sfx *= sfx_duck[:, None]


def norm(x, peak_db):
    p = np.max(np.abs(x)) + 1e-9
    return x / p * 10 ** (peak_db / 20)


music_n = norm(music, -6)
sfx_n = norm(sfx, -5)
mix = music_n * 0.9 + sfx_n * 0.85
mix = np.tanh(mix * 1.4) / np.tanh(1.4)  # soft clip
mix = norm(mix, -1.5)
fade = int(0.6 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


write(os.path.join(ROOT, 'public', 'audio', 'bed.wav'), mix)
write(os.path.join(ROOT, 'audio', 'stems', 'music.wav'), music_n)
write(os.path.join(ROOT, 'audio', 'stems', 'sfx.wav'), sfx_n)
print('wrote bed.wav', mix.shape[0] / SR, 's')
