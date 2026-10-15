#!/usr/bin/env python3
"""Writes narration-fa.srt and narration-fa.txt from src/timeline.json (single source of timing)."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(R, 'src', 'timeline.json'), encoding='utf-8'))
def ts(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{sec:02},{ms:03}'
lines = [l for l in tl['narration'] if not l.get('optional')]
with open(os.path.join(R, 'narration-fa.srt'), 'w', encoding='utf-8') as f:
    for i, l in enumerate(lines, 1):
        f.write(f"{i}\n{ts(l['start'])} --> {ts(l['end'])}\n‫{l['text']}‬\n\n")
with open(os.path.join(R, 'narration-fa.txt'), 'w', encoding='utf-8') as f:
    f.write('متن روایت «یک روز در زندگی یک گوریل» — برای ضبط روی ویدیو\n')
    f.write('زمان‌ها از شروع ویدیو است (ثانیه). تا قبل از «راستی...» لحن مستند حیات وحش؛ از «راستی» به بعد معمولی و رودررو.\n\n')
    for l in tl['narration']:
        f.write(f"[{l['start']:05.1f} – {l['end']:05.1f}]  {l['text']}\n")
print(len(lines), 'subtitle lines')
