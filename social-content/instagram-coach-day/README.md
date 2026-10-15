# indow reel — «یک روز در زندگی یک گوریل»

Remotion project for the 47-second Instagram Reel. Everything (character, scenes, music, SFX) is generated from code.

## Files
- `out/indow-coach-day-reel.mp4` — final reel (picture + music/SFX, **no voice** — you record the narration on top)
- `out/indow-coach-day-reel-guide.mp4` — same reel with an on-screen teleprompter showing each line when to read it
- `narration-fa.txt` — the script with timings · `narration-fa.srt` — Persian subtitles for Instagram
- `audio/stems/music.wav`, `audio/stems/sfx.wav`, `public/audio/bed.wav` — audio stems and the mix
- `BRIEF.md`, `STORYBOARD.md`, `DESIGN.md` — creative direction · `out/contact-sheet.jpg` — rendered frames for review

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
