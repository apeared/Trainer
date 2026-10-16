# indow reel — «یک روز در زندگی یک گوریل»

Remotion project for the 47-second Instagram Reel. Everything (character, scenes, music, SFX) is generated from code.

## Files
- `out/indow-coach-day-reel.mp4` — final reel (picture + music/SFX, **no voice** — you record the narration on top)
- `out/indow-coach-day-reel-guide.mp4` — same reel with an on-screen teleprompter showing each line when to read it
- `narration-fa.txt` — the script with timings · `narration-fa.srt` — Persian subtitles for Instagram
- `audio/stems/music.wav`, `audio/stems/sfx.wav`, `public/audio/bed.wav` — audio stems and the mix
- `BRIEF.md`, `STORYBOARD.md`, `DESIGN.md` — creative direction · `out/contact-sheet.jpg` — rendered frames for review

## Voiced version
`out/indow-coach-day-reel-voice.mp4` carries the recorded narration (`audio/voice/take-261016.m4a`):
```bash
ffmpeg -i audio/voice/take-261016.m4a -ar 48000 -ac 1 raw.wav
ffmpeg -i raw.wav -af "adeclip=window=55:overlap=75:threshold=10,highpass=f=80:poles=2,lowpass=f=13000,afftdn=nr=14:nf=-42:tn=1:om=o,agate=threshold=0.008:ratio=3:attack=5:release=120:range=0.06,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.5,alimiter=limit=0.89:level=false" -ar 48000 audio/voice/take-clean.wav   # noise reduction
python3 audio/place_voice.py audio/voice/take-clean.wav   # phrases → video beats, updates timeline.json
python3 audio/make_audio.py && python3 tools/make_srt.py   # bed ducked under the real phrases, SRT
python3 audio/mix_voice.py
ffmpeg -i audio/voice/final_mix.wav -af loudnorm=I=-14:TP=-1.0:LRA=9 -ar 48000 audio/voice/final_mix_norm.wav
ffmpeg -i out/indow-coach-day-reel.mp4 -i audio/voice/final_mix_norm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/indow-coach-day-reel-voice.mp4
```
Phrase cut points and target times are listed in `audio/place_voice.py` (cuts only in the pauses of the take).

## Recording the narration
Play `indow-coach-day-reel-guide.mp4`, read each line while its bar fills. Then, in any editor (CapCut, Premiere…),
put your voice on top of `indow-coach-day-reel.mp4` — the music is already ducked under every line. If your pace
differs, edit the times in `src/timeline.json` and re-render (the ducking, guide and SRT all follow that file).

## Re-render
```bash
npm install
python3 audio/make_audio.py      # music + SFX bed from src/timeline.json
python3 tools/make_srt.py        # SRT + script
npm run render                   # → out/indow-coach-day-reel.mp4
npm run render:guide             # → out/indow-coach-day-reel-guide.mp4
npm run studio                   # live preview
```
`remotion.config.ts` points at a Chrome headless shell (`REMOTION_BROWSER` overrides it).

## Product screens
`public/app/*.jpg` are screenshots of this repo's coach panel in dark mode with `seed_demo` data (synthetic people),
captured by `tools/reel-shots.mjs` against `pnpm dev` + the Django API. For the capture the local demo coach's theme
was set to the platform `brand` theme (indow orange) — a supported white-label option; no product code was changed.
