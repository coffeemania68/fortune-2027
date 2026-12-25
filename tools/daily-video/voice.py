"""문장 목록을 읽어 문장마다 WAV 하나씩 만듦. 사용법: python3 voice.py 문장.json 저장폴더 [목소리 F1~F5·M1~M5] [빠르기]
Supertonic 3 (기기 안에서 돌아가는 무료 음성, pip install supertonic). 처음 한 번 huggingface.co 에서 모델을 받음."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from supertonic import TTS

texts, out = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "F1"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 0.95
tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=voice)
durations = []
for i, t in enumerate(texts):
    wav, _ = tts.synthesize(t, voice_style=style, lang="ko", speed=speed, total_steps=12)
    x = np.asarray(wav, np.float32).reshape(-1)
    loud = np.flatnonzero(abs(x) > .012)                    # 앞뒤 빈 소리 자르기
    x = x[max(0, loud[0] - int(.03 * tts.sample_rate)):loud[-1] + int(.12 * tts.sample_rate)]
    x *= .12 / max(1e-4, np.sqrt(np.mean(x[abs(x) > .02] ** 2)))   # 문장끼리 크기 맞추기
    wavfile.write(out / f"{i}.wav", tts.sample_rate, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    durations.append(len(x) / tts.sample_rate)
(out / "durations.json").write_text(json.dumps(durations))
