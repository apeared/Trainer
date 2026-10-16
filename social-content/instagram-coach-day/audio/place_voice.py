#!/usr/bin/env python3
"""
Cuts the cleaned narration take into phrases (cut points sit in the natural pauses of the recording)
and places each phrase on the video's beat. Writes:
  audio/voice/voice_track.wav  – voice only, 47 s, aligned to the picture
  src/timeline.json            – narration windows updated to the real placement (drives ducking + SRT)

  python3 audio/place_voice.py <clean_voice.wav>
"""
import json
import os
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000

# (source start, source end, target start, text) — source times are in the original recording.
# Phrases that run together in the recording stay together (no edits inside a sentence).
PHRASES = [
    (0.38, 1.26, 0.10, 'یک روز...'),
    (1.63, 4.30, 1.23, 'در زندگی یک گوریل...'),
    (4.87, 8.83, 4.12, 'ساعت شیشِ صبحه. گوریل هنوز قهوه‌شو نخورده، که گوشیش شروع می‌کنه به لرزیدن.'),
    (9.84, 10.92, 8.22, 'سه نفر، هم‌زمان: «برنامه‌م کو؟»'),
    (10.92, 12.93, 9.50, 'یکی برنامه‌ی قبلیشو گم کرده.'),
    (12.93, 14.74, 11.62, 'یکی رکوردشو ثبت نکرده.'),
    (15.27, 17.42, 13.60, 'یکی هم می‌پرسه: «پس کی برنامه‌مو عوض می‌کنی؟»'),
    (17.85, 19.78, 16.20, 'واتساپ... تلگرام... دایرکت...'),
    (20.37, 22.43, 18.50, 'و همه یه سؤال دارن: «این حرکتو چطوری بزنم؟»'),
    (24.37, 28.47, 22.50, 'وزن‌ها توی نوت گوشی. عکس‌های پیشرفت لای چت‌ها. شهریه‌ها توی اکسل.'),
    (28.47, 31.28, 26.60, 'و گوریل فقط دنبال یه جوابه: کی پرداخت کرده؟ کی نه؟'),
    (32.24, 35.82, 30.00, 'گوریل اومده بود باشگاه که قوی بسازه... ولی کل روزش رفت پای پیدا کردن پیام و فایل.'),
    (37.51, 38.06, 35.60, 'راستی...'),
    (38.39, 40.89, 36.60, 'من درباره‌ی گوریل حرف نمی‌زدم. این ویدیو رو دو بار ببین.'),
]
PRE, POST, FADE = 0.05, 0.14, 0.012


def read(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768


def main():
    src = read(sys.argv[1])
    tl_path = os.path.join(ROOT, 'src', 'timeline.json')
    tl = json.load(open(tl_path, encoding='utf-8'))
    out = np.zeros(int(tl['duration'] * SR))
    narr = []
    for k, (a, b, t, text) in enumerate(PHRASES):
        # pad into the surrounding pause, but never past the midpoint to a neighbouring phrase
        lo = a - PRE if k == 0 or PHRASES[k - 1][1] < a - 0.02 else a
        hi = b + POST if k == len(PHRASES) - 1 or PHRASES[k + 1][0] > b + 0.02 else b
        if k and PHRASES[k - 1][1] < a - 0.02:
            lo = max(lo, (PHRASES[k - 1][1] + a) / 2)
        if k < len(PHRASES) - 1 and PHRASES[k + 1][0] > b + 0.02:
            hi = min(hi, (b + PHRASES[k + 1][0]) / 2)
        seg = src[int(lo * SR) : int(hi * SR)].copy()
        n = int(FADE * SR)
        seg[:n] *= np.linspace(0, 1, n)
        seg[-n:] *= np.linspace(1, 0, n)
        at = int((t - (a - lo)) * SR)
        out[at : at + len(seg)] += seg
        narr.append({'start': round(t, 2), 'end': round(t + (b - a), 2), 'text': text})
        print(f'{text[:28]:30s} src {a:5.2f}-{b:5.2f} -> {t:5.2f}-{t + b - a:5.2f}')
    # overlap check between consecutive placed phrases
    for p, q in zip(narr, narr[1:]):
        assert q['start'] >= p['end'] - 1e-6, (p, q)
    tl['narration'] = narr
    json.dump(tl, open(tl_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    os.makedirs(os.path.join(ROOT, 'audio', 'voice'), exist_ok=True)
    y = (np.clip(out, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(ROOT, 'audio', 'voice', 'voice_track.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


if __name__ == '__main__':
    main()
