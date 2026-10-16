#!/usr/bin/env python3
"""Final mix: music/SFX bed (already ducked under each narration window) + placed voice.
  python3 audio/mix_voice.py   → audio/voice/final_mix.wav (then loudness-normalised with ffmpeg, see README)"""
import os, wave
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BED_GAIN, VOICE_GAIN = 0.95, 0.95
def rd(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        return x.reshape(-1, w.getnchannels())
bed = rd(os.path.join(R, 'public/audio/bed.wav'))
v = rd(os.path.join(R, 'audio/voice/voice_track.wav'))[:, 0]
n = min(len(bed), len(v))
mix = bed[:n] * BED_GAIN + np.stack([v[:n], v[:n]], 1) * VOICE_GAIN
mix /= np.abs(mix).max() / 0.9
with wave.open(os.path.join(R, 'audio/voice/final_mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote audio/voice/final_mix.wav')
