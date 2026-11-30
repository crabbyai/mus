"""Heart Cold (Punjabi version) - original smooth Punjabi-pop/rap instrumental, 95 BPM, F# minor.
Plucked guitar, tumbi riff, bansuri flute, dhol accents, soft 808, snaps, shaker. Pure numpy, no samples.
One lyric line per bar. Writes rap/beats/heart-cold-punjabi.mp3 and .json (section timings for the vocal demo)."""
import numpy as np, subprocess, os, wave, json
SR = 44100; BPM = 95; BEAT = 60 / BPM; BAR = 4 * BEAT; STEP = BEAT / 4
rng = np.random.default_rng(23)
SECTIONS = [("intro", 4), ("verse", 12), ("hook", 8), ("verse", 12), ("hook", 8), ("verse", 12), ("hook", 8), ("outro", 8)]
N = int((sum(n for _, n in SECTIONS) * BAR + 6) * SR)
L, R, ML, MR, WL, WR = (np.zeros(N) for _ in range(6)); KICKS = []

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

# ---------- instruments ----------
def kick(v=1.0):
    n = int(0.35 * SR); tt = t(n); f = 48 + 80 * np.exp(-tt * 30)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 1.5) * v
def snap(v=1.0):   # finger snap + soft clap
    n = int(0.18 * SR); tt = t(n)
    return (fir_hp(rng.standard_normal(n), 2500) * np.exp(-tt * 40) + np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt * 120) * 0.3) * 0.6 * v
def shaker(v=1.0):
    n = int(0.07 * SR); tt = t(n); env = np.minimum(1, tt / 0.012) * np.exp(-tt * 55)
    return fir_hp(rng.standard_normal(n), 6000) * env * 0.3 * v
def dhol_bass(v=1.0):   # dhol "dagga": low head with pitch drop
    n = int(0.5 * SR); tt = t(n); f = 70 + 40 * np.exp(-tt * 18)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6) * 1.4) * v
def dhol_tilli(v=1.0):   # dhol "tilli": thin stick crack on the treble head
    n = int(0.12 * SR); tt = t(n)
    return (np.sin(2 * np.pi * 420 * tt) * 0.5 + fir_hp(rng.standard_normal(n), 1800)) * np.exp(-tt * 45) * 0.5 * v
def b808(m, dur, v=1.0):
    n = int(dur * SR); tt = t(n); f = hz(m)
    env = np.minimum(1, tt / 0.01) * np.exp(-tt * 1.2) * np.minimum(1, (dur - tt) / 0.03).clip(0)
    return np.tanh((np.sin(2 * np.pi * f * tt) + 0.1 * np.sin(4 * np.pi * f * tt)) * 1.5) * env * v
def guitar(m, dur=1.6, v=1.0):   # nylon-ish pluck: partials decay faster the higher they are
    n = int(dur * SR); tt = t(n); f = hz(m); s = np.zeros(n)
    for k in range(1, 12):
        if f * k > 9000: break
        s += np.sin(2 * np.pi * f * k * tt) * (np.sin(np.pi * k * 0.22) / k) * np.exp(-tt * (2.2 + 0.9 * k))
    s[:120] += rng.standard_normal(120) * np.linspace(0.1, 0, 120)
    return s * 0.28 * v
def tumbi(m, dur=0.5, v=1.0):   # bright single-string twang with a small pitch dip
    n = int(dur * SR); tt = t(n); f = hz(m) * (1 + 0.02 * np.exp(-tt * 40)); ph = 2 * np.pi * np.cumsum(f) / SR; s = np.zeros(n)
    for k in range(1, 14): s += np.sin(k * ph) / k ** 0.8 * np.exp(-tt * (5 + 1.4 * k))
    return np.tanh(s * 0.9) * 0.22 * v
def flute(m, dur, v=1.0, glide_from=None):   # bansuri: sine + breath, delayed vibrato, slide-in
    n = int(dur * SR); tt = t(n); f0 = hz(m)
    f = np.full(n, f0)
    if glide_from is not None:
        k = min(n, int(0.09 * SR)); f[:k] = hz(glide_from) * (f0 / hz(glide_from)) ** np.linspace(0, 1, k)
    f *= 1 + 0.006 * np.sin(2 * np.pi * 5.3 * tt) * np.clip((tt - 0.25) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    breath = fir_lp(fir_hp(rng.standard_normal(n), 1500), 5000) * 0.08
    env = np.minimum(1, tt / 0.06) * np.minimum(1, (dur - tt) / 0.12).clip(0)
    return (np.sin(ph) + 0.18 * np.sin(2 * ph) + breath) * env * 0.2 * v
def pad(notes, dur, v=1.0):
    n = int(dur * SR); tt = t(n); s = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.07): s += 2 * ((tt * hz(m + det)) % 1) - 1
    env = np.minimum(1, tt / 0.8) * np.minimum(1, (dur - tt) / 0.8).clip(0)
    return fir_lp(s, 1100) * env * 0.035 * v

# ---------- harmony: F#m | D | A | E ----------
ROOT = [30, 26, 33, 28]
CH = [[54, 57, 61], [50, 54, 57], [57, 61, 64], [52, 56, 59]]
ARP = [0, 1, 2, 1, 0 + 12, 2, 1, 2]   # guitar pattern over chord tones, 8th notes
TUMBI = [(0, 73), (2, 73), (3, 76), (4, 73), (6, 71), (8, 69), (10, 71), (11, 73), (12, 71), (14, 69)]   # per bar, 16ths
FLUTE = [(0, 73, 6, 71), (6, 76, 2, None), (8, 74, 4, None), (12, 73, 4, None),
         (16, 69, 6, 68), (22, 71, 2, None), (24, 73, 8, None)]   # 2-bar phrase: (step, note, len, slide-from)
K = [0, 7, 10]; DHOL = [(0, "b"), (3, "t"), (6, "b"), (8, "t"), (10, "b"), (11, "t"), (14, "t")]

bar0 = 0.0; timing = []
for name, nbars in SECTIONS:
    timing.append({"name": name, "start": round(bar0, 3), "bars": nbars})
    for b in range(nbars):
        at = bar0 + b * BAR; ci = b % 4; last = b == nbars - 1
        add(pad(CH[ci], BAR + 0.4), at, 0.9, 0, "m", 0.4)
        for k, ix in enumerate(ARP):   # guitar every section
            m = CH[ci][ix % 3] + (12 if ix >= 12 else 0) - 12
            add(guitar(m), at + k * 2 * STEP, 0.8 if name != "verse" else 0.6, -0.3 + 0.08 * k, "m", 0.3)
        if name in ("intro", "hook", "outro") and b % 2 == 0:
            for s, m, ln, g in FLUTE: add(flute(m, ln * STEP, 1.0, g), at + s * STEP, 0.9 if name == "hook" else 0.7, 0.25, "m", 0.5)
        if name == "hook" or (name == "verse" and b % 4 == 3):
            for s, m in TUMBI: add(tumbi(m), at + s * STEP, 0.7 if name == "hook" else 0.4, 0.35, "m", 0.25)
        if name in ("intro", "outro"):
            if name == "intro" and b == 3: add(dhol_bass(), at + 12 * STEP, 0.7); add(dhol_tilli(), at + 14 * STEP, 0.6)
            continue
        stop = 12 if (last and name == "verse") else 16
        for s in K:
            if s < stop: add(kick(), at + s * STEP, 0.8); KICKS.append(at + s * STEP)
        for s in (4, 12):
            if s < stop: add(snap(), at + s * STEP, 0.7, 0.1, "d", 0.3)
        for k in range(stop): add(shaker(1.0 if k % 2 else 0.6), at + k * STEP + (0.015 if k % 2 else 0), 0.6, -0.25)
        if name == "hook":   # bhangra dhol groove on the hooks
            for s, kind in DHOL:
                add(dhol_bass(0.9) if kind == "b" else dhol_tilli(), at + s * STEP, 0.55, 0.15 if kind == "t" else 0)
        for s, ln in ((0, 7), (7, 3), (10, 6)):
            if s < stop: add(b808(ROOT[ci], min(ln, stop - s) * STEP), at + s * STEP, 0.85)
    bar0 += nbars * BAR

# ---------- master ----------
it = t(int(2.0 * SR))
def ir():
    x = rng.standard_normal(len(it)) * np.exp(-it * 3.3); x[: int(0.02 * SR)] = 0; return fir_lp(x, 5500)
def conv(x, h):
    k = 1 << (len(x) + len(h) - 2).bit_length(); return np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(h, k), k)[: len(x)]
rl, rr = conv(fir_hp(WL, 250), ir()), conv(fir_hp(WR, 250), ir())
rs = 0.6 / max(1e-9, np.abs(np.stack([rl, rr])).max()) * max(np.abs(ML).max(), np.abs(MR).max())
ML += rl * rs * 0.5; MR += rr * rs * 0.5
duck = np.ones(N); dt = t(int(0.25 * SR))
for k in KICKS:
    i = int(k * SR); seg = duck[i:i + len(dt)]; seg[:] = np.minimum(seg, 1 - 0.3 * np.exp(-dt / 0.1)[: len(seg)])
L += ML * duck; R += MR * duck
mix = np.stack([L, R])[:, : int((bar0 + 4) * SR)]
fade = int(4 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix / np.abs(mix).max() * 1.3); mix *= 0.95 / np.abs(mix).max()
os.makedirs("rap/beats", exist_ok=True); wav = "/tmp/heart-cold-punjabi.wav"
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "256k",
                "-metadata", "title=Heart Cold (Punjabi Instrumental)", "-metadata", "artist=Adeel Rahman", "rap/beats/heart-cold-punjabi.mp3"], check=True)
os.remove(wav)
json.dump({"bpm": BPM, "bar": BAR, "sections": timing}, open("rap/beats/heart-cold-punjabi.json", "w"), indent=1)
print(f"length {int(bar0//60)}:{int(bar0%60):02d}")
