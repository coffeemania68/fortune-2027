"""문장 목록을 읽어 문장마다 WAV 하나씩 만듦. 사용법: python3 voice.py 문장.json 저장폴더 [목소리 F1~F5·M1~M5 또는 deep1~deep3] [빠르기]
Supertonic 3 (기기 안에서 돌아가는 무료 음성, pip install supertonic). 처음 한 번 huggingface.co 에서 모델을 받음."""
import hashlib, json, shutil, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from supertonic import TTS

# 중후한 남자 목소리: (섞을 목소리, 읽는 빠르기, 낮추는 정도). 낮추면 그만큼 느려지므로 조금 빠르게 읽힘
DEEP = {"deep1": (["M5"], 1.0, .92), "deep2": (["M2"], .98, .93), "deep3": (["M2", "M5"], .98, .93)}

texts, out = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "F1"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 0.95
names, speed, low = DEEP.get(voice, ([voice], speed, 1))
tts = TTS(auto_download=True)
styles = [tts.get_voice_style(voice_name=n) for n in names]
style = styles[0]
for k, v in list(vars(style).items()):
    if len(styles) > 1 and isinstance(v, np.ndarray):
        setattr(style, k, np.mean([getattr(s, k) for s in styles], axis=0).astype(v.dtype))
durations = []
store = Path(__file__).parent / "out" / "voice-cache"       # 한 번 읽은 문장(띠 이름 등)은 다시 만들지 않음
store.mkdir(parents=True, exist_ok=True)
for i, t in enumerate(texts):
    kept = store / (hashlib.sha1(f"{voice}|{speed}|{t}".encode()).hexdigest() + ".wav")
    if kept.exists():
        sr, x = wavfile.read(kept)
        shutil.copy(kept, out / f"{i}.wav")
        durations.append(len(x) / sr)
        continue
    wav, _ = tts.synthesize(t, voice_style=style, lang="ko", speed=speed, total_steps=12)
    x = np.asarray(wav, np.float32).reshape(-1)
    if low != 1:
        x = resample_poly(x, 1000, round(1000 * low))
    loud = np.flatnonzero(abs(x) > .012)                    # 앞뒤 빈 소리 자르기
    x = x[max(0, loud[0] - int(.03 * tts.sample_rate)):loud[-1] + int(.12 * tts.sample_rate)]
    x *= .12 / max(1e-4, np.sqrt(np.mean(x[abs(x) > .02] ** 2)))   # 문장끼리 크기 맞추기
    wavfile.write(out / f"{i}.wav", tts.sample_rate, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    shutil.copy(out / f"{i}.wav", kept)
    durations.append(len(x) / tts.sample_rate)
(out / "durations.json").write_text(json.dumps(durations))
