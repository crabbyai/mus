"""Demo vocal in Adeel's cloned voice (Chatterbox by default, or XTTS with ENGINE=xtts; reference from voice/adeel.*), one lyric line per bar, mixed over the beat.
usage: python scripts/rap_demo.py rap/lyrics/heart-cold-punjabi.txt rap/beats/heart-cold-punjabi
Writes rap/out/<lyrics name>-demo.mp3 (+ -vocal.wav). Chatterbox is MIT-licensed; XTTS is non-commercial."""
import glob, json, os, re, subprocess, sys
import numpy as np
SR = 44100
lyrics_p, beat = sys.argv[1], sys.argv[2]
meta = json.load(open(beat + ".json")); BAR = meta["bar"]
def ff(*c): print("+", " ".join(c)[:160], flush=True); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *c], check=True)
def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype="<f4").copy()

# lyrics -> sections of lines, checked against the beat's sections
secs, cur = [], None
for line in open(lyrics_p, encoding="utf-8"):
    line = line.strip()
    if not line or line.startswith("#"): continue
    m = re.fullmatch(r"\[(\w+)\]", line)
    if m: cur = [m.group(1), []]; secs.append(cur)
    else: cur[1].append(line)
names = [s["name"] for s in meta["sections"]]
if [s[0] for s in secs] != names: sys.exit(f"lyric sections {[s[0] for s in secs]} don't match beat {names}")

W = "/tmp/rapdemo"; os.makedirs(W, exist_ok=True)
ref = sorted(glob.glob("voice/adeel.*"))[0]
# pick the cleanest, most continuous 12 seconds of speech as the cloning reference
full = load(ref); hop = SR // 4; rms = np.array([np.sqrt(np.mean(full[i:i + hop] ** 2)) for i in range(0, len(full) - hop, hop)])
voiced = rms > np.percentile(rms, 35); win = 48   # 12 s in 0.25 s frames
best = max(range(0, max(1, len(voiced) - win)), key=lambda i: voiced[i:i + win].sum() - 0.3 * np.std(rms[i:i + win]) / (rms.mean() + 1e-9))
ff("-ss", f"{best * 0.25:.2f}", "-t", "12", "-i", ref, "-ac", "1", "-ar", "24000", "-af", "highpass=f=80,equalizer=f=1000:t=q:w=1.4:g=-3,loudnorm=I=-18", W + "/ref.wav")
print(f"reference: {best * 0.25:.1f}s-{best * 0.25 + 12:.1f}s of {ref}", flush=True)
ENGINE = os.environ.get("ENGINE", "chatterbox")
if ENGINE == "chatterbox":   # Resemble AI Chatterbox (MIT licence): natural zero-shot cloning with an energy control
    import torch, torchaudio
    from chatterbox.tts import ChatterboxTTS
    model = ChatterboxTTS.from_pretrained(device="cpu")
    def synth(text, path):
        torch.manual_seed(7)
        wav = model.generate(text, audio_prompt_path=W + "/ref.wav", exaggeration=0.75, cfg_weight=0.35, temperature=0.7)
        torchaudio.save(path, wav, model.sr)
else:
    from TTS.api import TTS
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
    def synth(text, path): tts.tts_to_file(text=text, speaker_wav=W + "/ref.wav", language="en", file_path=path, speed=1.15)
cache = {}
def say(text):
    if text in cache: return cache[text]
    raw = f"{W}/l{len(cache):03d}.wav"; out = raw.replace(".wav", "_t.wav")
    print(f"  line {len(cache) + 1}: {text}", flush=True); synth(text, raw)
    # trim silence at both ends
    ff("-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse", out)
    cache[text] = load(out); return cache[text]

total = int((meta["sections"][-1]["start"] + meta["sections"][-1]["bars"] * BAR + 6) * SR)
vox = np.zeros(total); dbl = np.zeros(total)
for (name, lines), s in zip(secs, meta["sections"]):
    for i, text in enumerate(lines[: s["bars"]]):
        v = say(text); target = BAR * 0.94
        if len(v) / SR > target:   # squeeze long lines into their bar
            p = f"{W}/fit.wav"; sf = min(len(v) / SR / target, 1.9)
            import soundfile  # noqa: comes with coqui-tts
            soundfile.write(f"{W}/in.wav", v, SR); ff("-i", f"{W}/in.wav", "-af", f"atempo={sf:.3f}", p); v = load(p)
        at = int((s["start"] + i * BAR + 0.02) * SR); v = v[: total - at]
        vox[at:at + len(v)] += v
        if name == "hook":   # double-track the hook
            d = int(0.017 * SR); dbl[at + d:at + d + len(v)] += v[: max(0, total - at - d)] * 0.55
import soundfile
soundfile.write(f"{W}/vox.wav", np.stack([vox + dbl * 0.3, vox + dbl]).T * 0.9 / max(1e-9, np.abs(vox + dbl).max()), SR)
name = os.path.splitext(os.path.basename(lyrics_p))[0]; os.makedirs("rap/out", exist_ok=True)
# vocal chain: clean lows, keep the nasal band down, presence, compression, a little room
chain = ("highpass=f=90,equalizer=f=1000:t=q:w=1.4:g=-4,equalizer=f=450:t=q:w=1.2:g=-2,equalizer=f=3500:t=q:w=1.0:g=3,"
         "acompressor=threshold=-20dB:ratio=4:attack=4:release=90:makeup=3,aecho=0.8:0.5:60|110:0.18|0.10")
ff("-i", f"{W}/vox.wav", "-af", chain, f"rap/out/{name}-vocal.wav")
ff("-i", f"rap/out/{name}-vocal.wav", "-i", beat + ".mp3", "-filter_complex",
   "[0:a]volume=1.0[v];[1:a]volume=0.62[b];[v][b]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-12:TP=-1:LRA=9[o]",
   "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "224k",
   "-metadata", f"title={name.replace('-', ' ').title()} (demo)", "-metadata", "artist=Adeel Rahman", "-metadata", "comment=Guide vocal in Adeel's AI-cloned voice", f"rap/out/{name}-demo.mp3")
os.remove(f"rap/out/{name}-vocal.wav")
print("done:", f"rap/out/{name}-demo.mp3", len(cache), "lines voiced")
