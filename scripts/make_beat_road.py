"""Heart Cold (road-rap version) - original UK road rap / drill-style instrumental, 140 BPM (half-time feel), E minor.
Sad dark piano, choir, sliding 808s, drill hats and snares. Pure numpy synthesis, no samples.
Same arrangement and timings as the grime version, so the lyrics map is unchanged.
Writes rap/beats/heart-cold-beat-road.mp3"""
import numpy as np, subprocess, os, wave
SR = 44100; BPM = 140; BEAT = 60 / BPM; BAR = 4 * BEAT; STEP = BEAT / 4
rng = np.random.default_rng(11)
SECTIONS = [("intro", 8), ("verse", 16), ("hook", 8), ("verse", 16), ("hook", 8), ("verse", 16), ("hook", 8), ("outro", 8)]
N = int((sum(n for _, n in SECTIONS) * BAR + 6) * SR)
L = np.zeros(N); R = np.zeros(N); ML = np.zeros(N); MR = np.zeros(N); WL = np.zeros(N); WR = np.zeros(N)
KICKS = []

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def t(n): return np.arange(n) / SR
def add(sig, at, gain=1.0, pan=0.0, bus="d", send=0.0):
    i = int(at * SR); sig = sig[: max(0, N - i)] * gain; j = i + len(sig)
    a, b = (L, R) if bus == "d" else (ML, MR)
    a[i:j] += sig * (1 - max(0, pan)); b[i:j] += sig * (1 + min(0, pan))
    if send: WL[i:j] += sig * send * (1 - max(0, pan)); WR[i:j] += sig * send * (1 + min(0, pan))
def fir_lp(x, fc, taps=255):
    n = np.arange(taps) - (taps - 1) / 2; h = np.sinc(2 * fc / SR * n) * np.hanning(taps); h /= h.sum()
    m = len(x) + taps - 1; k = 1 << (m - 1).bit_length(); d = (taps - 1) // 2
    return np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(h, k), k)[d:d + len(x)]
def fir_hp(x, fc): return x - fir_lp(x, fc)
def fir_bp(x, lo, hi): return fir_lp(x, hi) - fir_lp(x, lo)

# ---------- instruments ----------
def kick(v=1.0):
    n = int(0.3 * SR); tt = t(n); f = 50 + 110 * np.exp(-tt * 40)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14)
    s[:150] += rng.standard_normal(150) * np.linspace(0.7, 0, 150)
    return np.tanh(s * 2) * v
def snare(v=1.0):   # crisp drill snare: tone + bright noise + short room tail
    n = int(0.35 * SR); tt = t(n)
    body = (np.sin(2 * np.pi * 220 * tt) + 0.5 * np.sin(2 * np.pi * 330 * tt)) * np.exp(-tt * 35)
    nz = fir_hp(rng.standard_normal(n), 2200) * (np.exp(-tt * 22) + 0.15 * np.exp(-tt * 6))
    return (body * 0.5 + nz) * v
def rim(v=1.0):
    n = int(0.06 * SR); tt = t(n)
    return (np.sin(2 * np.pi * 1700 * tt) + fir_hp(rng.standard_normal(n), 4000) * 0.4) * np.exp(-tt * 90) * 0.5 * v
def hat(v=1.0):
    n = int(0.045 * SR); tt = t(n)
    return fir_hp(rng.standard_normal(n), 8000) * np.exp(-tt * 95) * 0.45 * v
def b808(m, dur, slide_to=None, v=1.0):   # sliding 808: sine + saturation, glides into the next note at the end
    n = int(dur * SR); tt = t(n); f = np.full(n, hz(m))
    if slide_to is not None:
        k = int(min(0.12, dur * 0.5) * SR); f[-k:] = hz(m) * (hz(slide_to) / hz(m)) ** np.linspace(0, 1, k) ** 0.6
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, tt / 0.004) * np.exp(-tt * 0.9) * np.minimum(1, (dur - tt) / 0.02).clip(0)
    s = np.sin(ph) + 0.15 * np.sin(2 * ph)
    s[:300] += np.sin(2 * np.pi * 180 * tt[:300]) * np.linspace(0.5, 0, 300)   # knock on the attack
    return np.tanh(s * 2.2) * env * v
def piano(m, dur=2.5, v=1.0):   # additive piano: inharmonic partials, hammer, faster decay up high
    n = int(dur * SR); tt = t(n); f = hz(m); s = np.zeros(n); B = 0.0004
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 12000: break
        s += (1 / k ** 1.3) * np.sin(2 * np.pi * fk * tt + rng.random()) * np.exp(-tt * (1.4 + 0.5 * k) * (f / 260) ** 0.35)
    ham = fir_hp(rng.standard_normal(400), 2500) * np.linspace(0.15, 0, 400)
    s[:400] += ham
    return s * np.minimum(1, tt / 0.002) * 0.22 * v
def choir(notes, dur, v=1.0):   # "aah" choir: detuned saws through two vowel formants
    n = int(dur * SR); tt = t(n); s = np.zeros(n)
    for m in notes:
        for det in (-0.08, 0.0, 0.09):
            vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * tt + rng.random() * 6)
            s += 2 * ((np.cumsum(np.full(n, hz(m + det)) * vib) / SR) % 1) - 1
    s = fir_bp(s, 550, 900) + 0.6 * fir_bp(s, 1000, 1350)
    env = np.minimum(1, tt / 0.9) * np.minimum(1, (dur - tt) / 0.8).clip(0)
    return s * env * 0.045 * v

def strings(m, dur, v=1.0):   # cinematic low strings: detuned saws, slow bow, vibrato
    n = int(dur * SR); tt = t(n); s = np.zeros(n)
    for det in (-0.1, 0.0, 0.1):
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.5 * tt + rng.random() * 6) * np.minimum(1, tt / 0.8)
        s += 2 * ((np.cumsum(np.full(n, hz(m + det)) * vib) / SR) % 1) - 1
    env = np.minimum(1, tt / 0.35) * np.minimum(1, (dur - tt) / 0.4).clip(0)
    return fir_lp(s, 1800) * env * 0.07 * v
def crackle(n):
    c = np.zeros(n); k = rng.integers(0, n, n // 900); c[k] = rng.standard_normal(len(k)) * 0.5
    return fir_lp(c, 6000) + fir_lp(rng.standard_normal(n), 300) * 0.01

# ---------- harmony: Em | Cmaj7 | Am | B7  (sad i - VI - iv - V) ----------
ROOT = [28, 24, 33, 23]                                    # E1 C1 A1 B0
CELLO = [[40, 47], [36, 43], [45, 52], [35, 42]]           # low string pairs
LH = [[40, 47, 52], [36, 43, 52], [45, 52, 57], [35, 42, 51]]   # piano left hand
CH = [[64, 67, 71], [64, 67, 71], [64, 69, 72], [63, 66, 71]]   # choir
# piano right hand, 2-bar phrase in 16th steps (0-31): sad, sparse, leaves room for the vocal
RH_A = [(0, 76), (4, 71), (6, 72), (8, 71), (12, 67), (16, 72), (20, 71), (22, 69), (24, 67), (28, 66)]
RH_B = [(0, 79), (3, 78), (6, 76), (8, 71), (12, 72), (16, 76), (19, 75), (22, 71), (24, 75), (28, 78)]
# 808 per bar: (step, length, offset from root, slide to offset)
B_A = [(0, 6, 0, None), (6, 2, 0, None), (10, 4, 0, 12), (14, 2, 12, None)]
B_B = [(0, 3, 0, None), (3, 5, 0, None), (8, 3, 7, None), (11, 5, 0, -2)]
K_A = [0, 6, 11]; K_B = [0, 3, 10]
HATS = [0, 2, 4, 6, 8, 10, 12, 14]

bar0 = 0.0
for name, nbars in SECTIONS:
    for b in range(nbars):
        at = bar0 + b * BAR; ci = b % 4; last = b == nbars - 1; prog = b / max(1, nbars - 1)
        full = name in ("verse", "hook")
        # piano: left hand every bar, right hand phrase every 2 bars (hook uses the higher phrase)
        lh_v = 0.8 if name != "outro" else 0.8 * (1 - prog * 0.8)
        for i, m in enumerate(LH[ci]): add(piano(m, BAR * 1.2, 0.9), at + i * 0.012, lh_v, -0.2, 'm', 0.25)
        if b % 2 == 0:
            ph = RH_B if name == "hook" else RH_A
            for s, m in ph:
                if name == "verse" and s % 8 == 4 and b % 4 == 2: continue   # thin out under verses
                add(piano(m, 2.2, 1.0), at + s * STEP, 0.85 if name != "verse" else 0.6, 0.15, 'm', 0.35)
                add(piano(m, 2.2, 1.0), at + s * STEP + 0.375, 0.18, -0.4, 'm', 0.3)   # soft echo
        if name in ("intro", "hook", "outro"):
            add(choir(CH[ci], BAR + 0.5, 1.0), at, 0.9 if name == "hook" else 0.6, 0, 'm', 0.6)
        if name == "hook" or (name == "verse" and b >= 8) or (name == "intro" and b >= 4):
            for i, m in enumerate(CELLO[ci]): add(strings(m, BAR + 0.3), at, 0.8 if name == "hook" else 0.5, -0.35 + 0.7 * i, 'm', 0.4)
        if name == "hook" and b % 2 == 1:   # choir "hey" stab on the last 16th
            add(choir([CH[ci][0] + 12, CH[ci][2] + 12], 0.35) * np.linspace(1, 0, int(0.35 * SR)) ** 2 * 3, at + 14 * STEP, 0.7, 0.2, 'm', 0.5)
        if name in ("intro", "outro"): add(crackle(int(BAR * SR)), at, 0.5, 0, 'm')
        if not full:
            if name == "intro" and b == 7:   # 808 teaser + hat roll into verse 1
                add(b808(ROOT[ci], BAR * 0.5, None, 0.8), at, 0.7)
                for k in range(12): add(hat(0.4 + k * 0.05), at + 2 * BEAT + k * STEP * 2 / 3, 0.7, 0.25)
            continue
        stop = 12 if (last and name == "verse") else 16      # drop the last beat before the hook
        # drums
        for s in (K_B if b % 2 else K_A):
            if s < stop: add(kick(), at + s * STEP, 0.75); KICKS.append(at + s * STEP)
        add(snare(), at + 8 * STEP, 0.7, 0.05, 'd', 0.25)                 # half-time snare on beat 3
        if b % 4 == 3 and stop == 16: add(snare(0.5), at + 15 * STEP, 0.4, 0.05)   # drill ghost snare
        if b % 2 == 1: add(rim(), at + 13 * STEP, 0.6, -0.3)
        pat = b % 4
        for s in HATS:
            if s >= stop: continue
            if pat == 1 and s == 6:   # triplet roll
                for k in range(3): add(hat(0.7), at + (s + k * 2 / 3) * STEP, 0.55, 0.3)
            elif pat == 3 and s >= 12:   # 32nd roll into the next bar
                for k in range(4): add(hat(0.5 + k * 0.12), at + (s + k * 0.5) * STEP, 0.55, 0.3)
            else:
                add(hat(1.0 if s % 4 == 0 else 0.7), at + s * STEP + (0.012 if s % 4 == 2 else 0), 0.55, 0.3)
        # sliding 808s
        bp = B_B if b % 2 else B_A
        for s, ln, off, sl in bp:
            if s >= stop: continue
            ln = min(ln, stop - s)
            add(b808(ROOT[ci] + off, ln * STEP, None if sl is None else ROOT[ci] + sl, 1.0), at + s * STEP, 0.9)
    if name == "verse":   # reverse-cymbal rise into each hook
        sw = int(BAR * SR); tt = t(sw)
        add(fir_hp(rng.standard_normal(sw), 4000) * (tt / tt[-1]) ** 3 * 0.2, bar0 + (nbars - 1) * BAR)
    bar0 += nbars * BAR

# ---------- master ----------
INTRO_END = 8 * BAR
ir_n = int(2.4 * SR); it = t(ir_n)
def make_ir():
    x = rng.standard_normal(ir_n) * np.exp(-it * 2.9); x[: int(0.018 * SR)] = 0   # pre-delay
    return fir_lp(x, 5000)
def conv(x, h):
    k = 1 << (len(x) + len(h) - 2).bit_length()
    return np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(h, k), k)[: len(x)]
WL = fir_hp(WL, 250); WR = fir_hp(WR, 250)
revL = conv(WL, make_ir()); revR = conv(WR, make_ir())
rs = 0.6 / max(1e-9, np.abs(np.stack([revL, revR])).max()) * max(np.abs(ML).max(), np.abs(MR).max())
ML += revL * rs * 0.55; MR += revR * rs * 0.55
duck = np.ones(N); tt = t(int(0.25 * SR))
for k in KICKS:
    i = int(k * SR); seg = duck[i:i + len(tt)]; seg[:] = np.minimum(seg, 1 - 0.4 * np.exp(-tt / 0.09)[: len(seg)])
ML *= duck; MR *= duck
ie = int(INTRO_END * SR)   # intro sounds like an old record, then opens up on the drop
for a in (ML, MR):
    lo = fir_lp(a[:ie], 1400); a[:ie] = fir_hp(lo, 180) * 2.2
L += ML; R += MR
mix = np.stack([L, R])[:, : int((bar0 + 4) * SR)]
fade = int(4 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix / np.abs(mix).max() * 1.3); mix *= 0.95 / np.abs(mix).max()
os.makedirs("rap/beats", exist_ok=True); wav = "/tmp/heart-cold-road.wav"
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "256k",
                "-metadata", "title=Heart Cold (Road Rap Instrumental)", "-metadata", "artist=Adeel Rahman",
                "rap/beats/heart-cold-beat-road.mp3"], check=True)
os.remove(wav); print(f"length {int(bar0//60)}:{int(bar0%60):02d}")
