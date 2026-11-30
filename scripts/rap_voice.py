"""Grime voice studio (free). Put a recorded verse in rap/in/ (Adeel rapping, with or without the beat).
Demucs splits the vocal from the beat -> FreeVC turns the vocal into the reference voice (voice/adeel.*, nasal tone filtered)
-> beat mixed back -> rap/out/<name>.mp3, tagged as an AI voice. Verses already in rap/out are skipped."""
import glob, os, subprocess, sys
VOICE = sorted(glob.glob("voice/ardadz.*")) or sorted(glob.glob("voice/adeel.*")); W = "/tmp/rapwork"   # Adeel's own de-nasal voice unless another reference is added
os.makedirs(W, exist_ok=True); os.makedirs("rap/out", exist_ok=True)
def run(*c): print("+", " ".join(c)[:200], flush=True); subprocess.run(c, check=True)
def ff(*c): run("ffmpeg", "-y", "-loglevel", "error", *c)
if not VOICE: sys.exit("No reference voice in voice/")
ff("-i", VOICE[0], "-ac", "1", "-ar", "16000", "-t", "60", W + "/ref.wav")
ins = [p for p in sorted(glob.glob("rap/in/*")) if p.lower().endswith((".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".mp4", ".mov"))]
todo = [p for p in ins if not os.path.exists("rap/out/" + os.path.splitext(os.path.basename(p))[0] + ".mp3")]
print("verses to convert:", todo, flush=True)
for p in todo:
    name = os.path.splitext(os.path.basename(p))[0]; d = f"{W}/{name}"; os.makedirs(d, exist_ok=True)
    ff("-i", p, "-vn", "-ac", "2", "-ar", "44100", f"{d}/a.wav")
    run(sys.executable, "-m", "demucs", "--two-stems=vocals", "-n", "htdemucs", "-d", "cpu", "-o", d, f"{d}/a.wav")
    sep = f"{d}/htdemucs/a"
    ff("-i", f"{sep}/vocals.wav", "-ac", "1", "-ar", "24000", f"{d}/v_in.wav")
    run("tts", "--model_name", "voice_conversion_models/multilingual/vctk/freevc24", "--source_wav", f"{d}/v_in.wav",
        "--target_wav", W + "/ref.wav", "--out_path", f"{d}/v_out.wav")
    # grime vocal chain: tight low end, presence, compression, then the beat back underneath
    ff("-i", f"{d}/v_out.wav", "-i", f"{sep}/no_vocals.wav", "-filter_complex",
       "[0:a]aresample=44100,highpass=f=90,equalizer=f=1000:t=q:w=1.4:g=-4,equalizer=f=450:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.2:g=3,acompressor=threshold=-18dB:ratio=4:attack=5:release=80,volume=1.7[v];"
       "[1:a]volume=0.85[b];[v][b]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[o]",
       "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k",
       "-metadata", "comment=AI voice. Written and performed by Adeel Rahman.", f"rap/out/{name}.mp3")
print("done:", len(todo))
