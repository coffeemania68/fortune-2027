"""효과음만 있는 소리: 장면마다 맑은 종, 드문드문 뜯는 현, 아주 작은 겨울바람. 모두 여기서 만들어 저작권 걱정이 없음."""
import json, sys, wave
import numpy as np

SR = 44100
out, cfg = sys.argv[1], json.loads(sys.argv[2])
T = cfg["T"]
starts = np.concatenate([[0], np.cumsum(T)])
N = int(starts[-1] * SR)
rng = np.random.default_rng(100 + cfg["seed"])
mix = np.zeros(N + SR * 6)


def put(s, t, g):
    i = int(t * SR)
    s = s[:len(mix) - i]
    mix[i:i + len(s)] += s * g


def bell(f, d=1.1):
    t = np.arange(int(SR * d * 4)) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * q)) for r, a, q in ((1, 1, 1), (2.0, .35, .6), (2.76, .2, .4), (5.4, .06, .15)))
    return s * np.minimum(1, t / .004)


def pluck(f, d=3.2):
    """가야금처럼 뜯는 소리 (Karplus-Strong)"""
    p = int(SR / f)
    buf = np.convolve(rng.uniform(-1, 1, p), np.ones(6) / 6, "same")
    rows = [buf]
    for _ in range(int(SR * d / p)):
        b = rows[-1]
        rows.append(.4985 * (b + np.roll(b, 1)))
    s = np.concatenate(rows)
    return s / abs(s).max() * np.exp(-np.arange(len(s)) / (SR * 1.3))


def wind(n):
    m = n // 64 + 2
    x = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    y = np.fft.irfft(x * np.exp(-((np.log(f + 1) - np.log(420)) / .6) ** 2), n)
    slow = np.interp(np.arange(n), np.arange(0, n + SR * 4, SR * 4), rng.uniform(.35, 1, n // (SR * 4) + 2)[:len(np.arange(0, n + SR * 4, SR * 4))])
    return y / abs(y).max() * slow


mix[:N] += wind(N) * .05
PENTA = [196.0, 220.0, 261.6, 293.7, 329.6, 392.0, 440.0, 523.3]     # 솔라도레미
k = 4
t = 1.2
while t < starts[-1] - 3:
    k = int(np.clip(k + rng.integers(-2, 3), 0, len(PENTA) - 1))
    put(pluck(PENTA[k]), t, .13)
    if rng.random() < .3:
        put(pluck(PENTA[max(0, k - 2)]), t + .28, .09)
    t += rng.choice([1.5, 2.25, 3.0])

SCALE = [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5]
put(bell(523.3), .05, .22)
put(bell(784.0), .35, .18)
for i, s in enumerate(starts[1:-2]):
    put(bell(SCALE[(i * 2) % 6]), s + .05, .2)
for i, n in enumerate(cfg["stars"]):                                 # 별이 켜질 때 작게 또롱
    for j in range(n):
        put(bell(1046.5 * [1, 1.122, 1.26, 1.498, 1.682][j], .22), starts[2 + i] + .4 + j * .16, .05)
for i, f in enumerate((523.3, 659.3, 784.0, 1046.5)):                # 마지막 띠 공개
    put(bell(f, 1.4), starts[-2] + .85 + i * .1, .2)

mix = mix[:N]
mix[-int(SR * 1.2):] *= np.linspace(1, 0, int(SR * 1.2))
mix = np.tanh(mix * 3.2)
mix *= .84 / abs(mix).max()
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
