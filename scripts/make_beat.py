"""Heart Cold - original dark grime instrumental, 140 BPM, E Phrygian/harmonic minor.
Pure numpy synthesis (no samples). Writes rap/beats/heart-cold-beat.wav/.mp3.
Arrangement (bars): intro 8 | verse1 16 | hook 8 | verse2 16 | hook 8 | verse3 16 | hook 8 | outro 8"""
import numpy as np, subprocess, os, wave
SR = 44100; BPM = 140; BEAT = 60 / BPM; BAR = 4 * BEAT; STEP = BEAT / 4
rng = np.random.default_rng(7)
SECTIONS = [("intro", 8), ("verse", 16), ("hook", 8), ("verse", 16), ("hook", 8), ("verse", 16), ("hook", 8), ("outro", 8)]
TOTAL_BARS = sum(n for _, n in SECTIONS)
N = int((TOTAL_BARS * BAR + 4) * SR)
L = np.zeros(N); R = np.zeros(N)

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def t(n): return np.arange(n) / SR
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, N - i)]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan)); R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))
def fir_lp(x, fc, taps=255):
    n = np.arange(taps) - (taps - 1) / 2; h = np.sinc(2 * fc / SR * n) * np.hanning(taps); h /= h.sum()
    m = len(x) + taps - 1; k = 1 << (m - 1).bit_length()
    d = (taps - 1) // 2   # remove the filter delay so x - lowpass(x) is a true highpass
    return np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(h, k), k)[d:d + len(x)]
def fir_hp(x, fc): return x - fir_lp(x, fc)

# ---------- instruments ----------
def kick(v=1.0):
    n = int(0.45 * SR); tt = t(n); f = 45 + 95 * np.exp(-tt * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7)
    s[:200] += rng.standard_normal(200) * np.linspace(0.6, 0, 200)   # click
    return np.tanh(s * 1.6) * v
def snare(v=1.0):
    n = int(0.28 * SR); tt = t(n)
    body = np.sin(2 * np.pi * 185 * tt) * np.exp(-tt * 30)
    nz = fir_hp(rng.standard_normal(n), 1500) * np.exp(-tt * 16)
    return (body * 0.6 + nz * 0.9) * v
def clap(v=1.0):
    n = int(0.25 * SR); tt = t(n); env = np.zeros(n)
    for d in (0, 0.011, 0.022): i = int(d * SR); env[i:] += np.exp(-(tt[: n - i]) * 60)
    env += np.exp(-tt * 12) * 0.4
    return fir_hp(rng.standard_normal(n), 1100) * env * 0.6 * v
def hat(v=1.0, open_=False):
    n = int((0.22 if open_ else 0.05) * SR); tt = t(n)
    return fir_hp(rng.standard_normal(n), 7000) * np.exp(-tt * (14 if open_ else 80)) * 0.5 * v
def sub(m, dur, v=1.0):
    n = int(dur * SR); tt = t(n); f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
    env = np.minimum(1, tt / 0.005) * np.minimum(1, (dur - tt) / 0.03).clip(0)
    return np.tanh(s * 1.8) * env * v
def square(m, dur, v=1.0, cutoff=2600):   # eski-style pulse lead
    n = int(dur * SR); tt = t(n); f = hz(m)
    s = np.sign(np.sin(2 * np.pi * f * tt) + 0.2) + 0.5 * np.sign(np.sin(2 * np.pi * f * 1.005 * tt))
    env = np.minimum(1, tt / 0.003) * np.exp(-tt * 5)
    return fir_lp(s * env, cutoff, 127) * 0.35 * v
def bell(m, dur=1.4, v=1.0):
    n = int(dur * SR); tt = t(n); f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * d) for r, a, d in ((1, 1, 2.2), (2.76, .45, 4.5), (5.4, .2, 8), (8.93, .1, 12)))
    return s * np.minimum(1, tt / 0.002) * 0.3 * v
def pad(notes, dur, v=1.0, cutoff=1400):
    n = int(dur * SR); tt = t(n); s = np.zeros(n)
    for m in notes:
        for det in (-0.12, 0, 0.12):
            f = hz(m + det); s += 2 * ((tt * f) % 1) - 1   # detuned saws
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (dur - tt) / 0.6).clip(0)
    return fir_lp(s, cutoff, 255) * env * 0.05 * v

# ---------- harmony: Em | C | F | B  (i - VI - bII - V) ----------
ROOTS = [28, 24, 29, 23]                                  # sub (E1 C1 F1 B0)
CHORDS = [[52, 55, 59], [48, 52, 55], [53, 57, 60], [47, 51, 54]]
BELL = [(0, 76), (3, 79), (6, 77), (8, 76), (11, 71), (14, 72)]   # per bar, 16th steps (E5 G5 F5 E5 B4 C5)
BELL2 = [(0, 76), (3, 77), (6, 79), (10, 83), (12, 81), (14, 79)]
HOOK_LEAD = [(0, 64, 2), (2, 64, 1), (3, 67, 2), (6, 65, 2), (8, 64, 3), (11, 59, 1), (12, 60, 2), (14, 59, 2)]
SUB_PAT = [(0, 5), (6, 3), (10, 4), (14, 2)]               # (step, length in steps)
KICK_A = [0, 10]; KICK_B = [0, 6, 10]; KICK_HOOK = [0, 3, 10, 13]

bar0 = 0.0
for name, nbars in SECTIONS:
    for b in range(nbars):
        at = bar0 + b * BAR; ci = b % 4; last = b == nbars - 1
        prog = b / max(1, nbars - 1)
        # pad and bell: everywhere, filter opens through the intro
        cut = {"intro": 500 + 1500 * prog, "outro": 1800 - 1400 * prog}.get(name, 1600)
        add(pad(CHORDS[ci], BAR + 0.3, 1.0, cut), at, 1.0 if name != "verse" else 0.7)
        motif = BELL2 if (name == "hook" or b % 8 >= 4) else BELL
        if name != "verse" or b % 2 == 0:
            for s, m in motif:
                add(bell(m, v=0.8), at + s * STEP, 0.9, -0.3)
                add(bell(m, v=0.8), at + s * STEP + 3 * STEP, 0.35, 0.4)   # dotted-8th echo
        if name in ("intro", "outro"):
            if name == "intro" and b >= 4: add(sub(ROOTS[ci], BAR * 0.9, 0.7), at, 0.6)
            if name == "intro" and b >= 6:
                for k in range(16): add(hat(0.4 + 0.4 * (k % 2 == 0)), at + k * STEP, 0.7, 0.2)
            continue
        if last and name == "verse":       # drop out for the last beat before the hook
            stop = 12
        else: stop = 16
        # drums
        kp = KICK_HOOK if name == "hook" else (KICK_B if b % 2 else KICK_A)
        for s in kp:
            if s < stop: add(kick(), at + s * STEP, 0.9)
        if 8 < stop or True: add(snare(), at + 8 * STEP, 0.55); add(clap(), at + 8 * STEP, 0.6, 0.1)
        if name == "hook": add(clap(0.7), at + 15 * STEP, 0.4, -0.1)
        roll = (b % 4 == 3)
        for k in range(stop):
            if k % 2 == 0 or (roll and k >= 12) or name == "hook":
                vel = 1.0 if k % 4 == 2 else 0.6
                add(hat(vel), at + k * STEP, 0.6, 0.25)
        if roll and stop == 16:
            for k in range(6): add(hat(0.5 + k * 0.08), at + 14 * STEP + k * STEP / 3, 0.5, 0.25)   # triplet roll
        if b % 4 == 1: add(hat(0.8, True), at + 14 * STEP, 0.5, 0.3)
        # sub
        for s, ln in SUB_PAT:
            if s < stop: add(sub(ROOTS[ci], ln * STEP, 1.0), at + s * STEP, 0.85)
        # square lead: hook only, plus a quiet tease in the second half of each verse
        if name == "hook" or (name == "verse" and b >= 8 and b % 2 == 1):
            g = 0.9 if name == "hook" else 0.35
            shift = [0, -4, 1, -1][ci]
            for s, m, ln in HOOK_LEAD:
                add(square(m + shift, ln * STEP, 1.0), at + s * STEP, g, -0.15)
                add(square(m + shift + 12, ln * STEP, 0.5, 4000), at + s * STEP, g * 0.4, 0.3)
    # crash-ish noise swell into hooks
    if name == "verse":
        sw = int(BAR * SR); tt = t(sw)
        add(fir_hp(rng.standard_normal(sw), 3000) * (tt / tt[-1]) ** 2 * 0.25, bar0 + (nbars - 1) * BAR)
    bar0 += nbars * BAR

# ---------- master ----------
mix = np.stack([L, R]); mix = mix[:, : int((bar0 + 3) * SR)]
fade = int(3 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix / np.abs(mix).max() * 1.4) ; mix *= 0.95 / np.abs(mix).max()
os.makedirs("rap/beats", exist_ok=True)
wav = "rap/beats/heart-cold-beat.wav"
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "256k",
                "-metadata", "title=Heart Cold (Instrumental)", "-metadata", "artist=Adeel Rahman", "rap/beats/heart-cold-beat.mp3"], check=True)
os.remove(wav)
t0 = 0
for name, n in SECTIONS:
    print(f"{int(t0//60)}:{int(t0%60):02d}  {name} ({n} bars)"); t0 += n * BAR
print(f"length {int(bar0//60)}:{int(bar0%60):02d}")
