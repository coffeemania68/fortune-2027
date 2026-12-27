"""목소리 + 아주 작은 배경 소리(잔잔한 화음). 배경 소리는 여기서 만들어 저작권 걱정이 없음."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d

out = Path(sys.argv[1])
C = json.loads((out / "cues.json").read_text())
SR = 44100
N = int(C["total"] * SR)
voice = np.zeros(N + SR)
for k, t in C["cues"]:
    sr, x = wavfile.read(out / "voice" / f"{k}.wav")
    x = x / 32768
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    i = int(t * SR)
    voice[i:i + len(x)] += x[:len(voice) - i]
voice = voice[:N]

pad = np.zeros(N + SR * 12)
CHORDS = [(130.8, 196.0, 329.6, 392.0), (110.0, 164.8, 261.6, 329.6), (87.3, 174.6, 261.6, 349.2), (98.0, 196.0, 293.7, 392.0)]
L = 9.0
n = int(L * 1.45 * SR)
t = np.arange(n) / SR
env = np.sin(np.pi * np.arange(n) / n) ** 1.3
for k in range(int(C["total"] / L) + 1):
    s = sum(np.sin(2 * np.pi * f * d * t + j) * a * (1 if m == 1 else .22) / m
            for j, f in enumerate(CHORDS[k % 4]) for d, a in ((.998, .5), (1.002, .5)) for m in (1, 2))
    i = int(max(0, k * L - 2) * SR)
    pad[i:i + n] += s * env
pad = pad[:N]
pad /= abs(pad).max()


def bell(f):
    q = np.arange(SR * 3) / SR
    return (np.sin(2 * np.pi * f * q) * np.exp(-q / .9) + .3 * np.sin(2 * np.pi * 2.76 * f * q) * np.exp(-q / .3)) * np.minimum(1, q / .005)


fx = np.zeros(N + SR * 4)
for k, s in enumerate(C["starts"]):                       # 띠가 바뀔 때 작은 종 하나
    b = bell((523.3, 587.3, 659.3, 784.0)[k % 4]); i = int(s * SR); fx[i:i + len(b)] += b

w = int(.25 * SR)                                         # 말할 때는 배경 소리를 줄임
e = np.sqrt(np.maximum(0, uniform_filter1d(voice ** 2, w, mode="constant")))
duck = 1 - .55 * np.clip(e / .05, 0, 1)
mix = voice + pad * .045 * duck + fx[:N] * .03
mix[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR))
mix *= .85 / max(.85, abs(mix).max())
wavfile.write(out / "sound.wav", SR, (mix * 32767).astype(np.int16))
