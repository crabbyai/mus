"""Shared FreeVC helper: converts long audio in short chunks so the runner doesn't run out of memory."""
import glob, os, subprocess
_tts = None
def convert(src, ref, out, chunk=20):
    global _tts
    if _tts is None:
        from TTS.api import TTS
        _tts = TTS("voice_conversion_models/multilingual/vctk/freevc24")
    d = out + ".parts"; os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-f", "segment", "-segment_time", str(chunk), "-ac", "1", "-ar", "24000", f"{d}/in_%04d.wav"], check=True)
    parts = sorted(glob.glob(f"{d}/in_*.wav")); outs = []
    for i, p in enumerate(parts):
        o = p.replace("in_", "out_"); print(f"  voice chunk {i + 1}/{len(parts)}", flush=True)
        _tts.voice_conversion_to_file(source_wav=p, target_wav=ref, file_path=o); outs.append(o)
    with open(f"{d}/list.txt", "w") as f: f.writelines(f"file '{os.path.abspath(o)}'\n" for o in outs)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{d}/list.txt", out], check=True)
    subprocess.run(["rm", "-rf", d])
