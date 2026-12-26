"""젊은 목소리를 나이 지긋한 목소리로 바꿈: 음높이와 울림을 낮추고, 아주 약한 떨림과 숨소리를 더함"""
import numpy as np
import pyworld as pw
from scipy.ndimage import gaussian_filter1d


def age(x, sr, pitch, body, tremble, breath, soften):
    r = np.random.default_rng(1)
    f0, t = pw.harvest(x, sr, f0_floor=55, f0_ceil=260)
    f0 = pw.stonemask(x, f0, t, sr)
    sp, ap = pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr)
    n, k = sp.shape
    wobble = np.sin(2 * np.pi * 4.6 * t + np.cumsum(r.normal(0, .05, n))) + .9 * gaussian_filter1d(r.normal(0, 1, n), 2)
    f0 = f0 * pitch * (1 + tremble * wobble)
    # 울림(몸집)을 body 배로 낮추고, 2kHz 위는 조금 부드럽게
    at = np.minimum(np.arange(k) / body, k - 1)
    lo = at.astype(int)
    hi, w, hz = np.minimum(lo + 1, k - 1), at - lo, np.arange(k) * sr / 2 / (k - 1)
    sp = np.exp(np.log(sp[:, lo]) * (1 - w) + np.log(sp[:, hi]) * w)
    sp *= 10 ** (-soften * np.clip(np.log2(np.maximum(hz, 1) / 2000), 0, 2) / 10)
    ap = np.clip(ap + breath * np.clip(hz / 4000, 0, 1) * (1 - ap), 0, 1)
    return pw.synthesize(f0, np.ascontiguousarray(sp), np.ascontiguousarray(ap), sr)
