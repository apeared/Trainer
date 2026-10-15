# Design system

All tokens live in `src/theme.ts`; brand values are copied from `packages/tokens` (theme `brand`, dark mode).

## Palette
| Token | Value | Use |
|---|---|---|
| bg | `#0A0A0A` | set, twist, end card |
| surface / elevated | `#141414` / `#1C1C1C` | notification + file cards |
| border | `#2A2A2A` | card outlines |
| text / secondary / muted | `#FFFFFF` / `#D4D4D4` / `#A3A3A3` | type |
| **orange** | `#FF9A1F` | the single accent: highlighted words, neon strip, rim light, CTA |
| error / success / record | `#F87171` / `#4ADE80` / `#FACC15` | ✗ ✓ ؟ and the missing record |
| other apps | green / blue / pink dots | WhatsApp / Telegram / Direct are named in text with a colour dot only — no third-party logos |

## Typography
Vazirmatn FD (the product's own font files from `backend/core/pdf/fonts`), weights 400/500/700/800. Headlines 800,
92–190 px, animated **word by word** (never letter by letter, so Persian joining is preserved). Manual line breaks
(`|` in `Kinetic`) keep two-line headlines balanced. All numbers are Persian digits.

## The gorilla («گوریل»)
Original 2.5D vector character (`src/components/Gorilla.tsx`): egg-shaped crest, charcoal fur with procedural strands
and displaced (fuzzy) silhouette, leathery face mask, heavy brow ridge, deep-set amber eyes with catch-lights, broad
nose. Wardrobe: black tank with orange trim, orange whistle lanyard, small indow tile on the chest.
Rig: per-frame expression (lids, brows, gaze, mouth, smile/smirk), blinks, breathing, head tilt, two-bone IK arms,
phone-in-hand with live lock screen. Presets: tired, done, annoyed, panic, shocked, deadpan, smug, confident.
Arc: sleepy → annoyed → panic → frozen deadpan → smug → confident.

## Lighting & composition
Dark gym office in parallax layers: radial wall falloff, warm window beams, bokeh, orange neon strip (brand), blurred
whiteboard, dumbbell rack, foreground desk with 06:00 clock and mug. Orange rim light on the right edge of the
character. Headlines live at y ≈ 250–700 (below Instagram's top UI), the character's face at y ≈ 1100–1450, nothing
critical in the bottom 380 px except the character's body.

## Motion
Springs for every entrance (damping 9–15), whip pans with directional blur between beats, snap zooms, deterministic
camera shake that scales with stress, one real stillness (the freeze), CRT-off + rewind for the twist, and continuity
at the reveal (the chaos objects fly into the phone; the phone collapses into the logo tile). Everything is a pure
function of the frame (seeded PRNG, no timers, no network), so any frame renders identically.

## Sound
Original synthesized score (`audio/make_audio.py`, no samples): a sneaky 120 BPM minor groove — kick, snare, hats,
staccato bass, marimba-style motif — that tightens scene by scene, a riser into the freeze, tape-stop, clock ticks in
the silence, CRT zap, a rewind warble, then a major-key groove and a 4-note sonic logo on the end card. Original
notification chimes and vibration. Music is ducked 9 dB in every narration window so your voice sits on top.
Bed loudness ≈ −20 LUFS (leave room for the voice; final mix target ≈ −14 LUFS).
