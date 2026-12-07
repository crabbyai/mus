"""Free re-voicing for the Mystery page (no paid services).
yt-dlp gets @revivalofwisdom3's newest TikToks -> Demucs splits voice from music ->
FreeVC (Coqui) turns the voice into Adeel's (reference: voice/adeel.*) -> music mixed back ->
portfolio/mystery/dubbed/<id>.mp4 + manifest.json.  --test uses a stand-in voice and doesn't publish."""
import argparse, glob, json, os, subprocess, sys, shutil, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import vc   # chunked voice conversion
ap = argparse.ArgumentParser(); ap.add_argument("--max", type=int, default=6); ap.add_argument("--test", action="store_true")
ap.add_argument("--profile", default="https://www.tiktok.com/@revivalofwisdom3"); a = ap.parse_args()
ROOT = "portfolio/mystery"; OUT = "/tmp/dub-test" if a.test else os.path.join(ROOT, "dubbed"); W = "/tmp/dubwork"
os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True)
def run(*c): print("+", " ".join(c)[:200], flush=True); subprocess.run(c, check=True)
def ff(*c): run("ffmpeg", "-y", "-loglevel", "error", *c)

# 1. the reference voice
refs = sorted(glob.glob("voice/adeel.*"))
if a.test or not refs:
    if not a.test: sys.exit("Add a 15-60 second recording of Adeel talking as voice/adeel.m4a (or .mp3/.wav)")
    run("espeak-ng", "-v", "en-us+m3", "-s", "150", "-w", W + "/ref.wav", "Assalamu alaikum. This is a stand in voice for testing the mystery page pipeline. It speaks for about ten seconds so the converter has something to learn from.")
else:
    ff("-i", refs[0], "-ac", "1", "-ar", "16000", "-t", "60", W + "/ref.wav")

# 2. newest videos not done yet
man_p = os.path.join(ROOT, "manifest.json"); man = json.load(open(man_p)) if os.path.exists(man_p) else {"creator": "@revivalofwisdom3", "videos": []}
done = {v.get("id") for v in man["videos"]}
info = json.loads(subprocess.run(["yt-dlp", "--flat-playlist", "-J", "--playlist-end", str(a.max * 3), a.profile], check=True, capture_output=True, text=True).stdout)
todo = [e for e in info.get("entries", []) if e.get("id") and e["id"] not in done][: (3 if a.test else a.max)]
print("new videos:", [e["id"] for e in todo], flush=True)

IMG = (".jpg", ".jpeg", ".png", ".webp", ".image")
def dub(e):
    vid = e["id"]; d = f"{W}/{vid}"; os.makedirs(d, exist_ok=True)
    run("yt-dlp", "-q", "-f", "bv*+ba/b/ba", "--merge-output-format", "mp4", "--write-thumbnail", "--convert-thumbnails", "jpg", "-o", f"{W}/{vid}.%(ext)s", e.get("url") or f"{a.profile}/video/{vid}")
    files = glob.glob(f"{W}/{vid}.*")
    media = sorted([p for p in files if not p.lower().endswith(IMG)], key=lambda p: not p.endswith(".mp4"))
    imgs = [p for p in files if p.lower().endswith(IMG)]
    if not media: print("skip", vid, "- no audio/video downloaded (photo post without sound?)", flush=True); return False
    src = media[0]
    probe = lambda kind: bool(subprocess.run(["ffprobe", "-v", "error", "-select_streams", kind, "-show_entries", "stream=index", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip())
    if not probe("a"): print("skip", vid, "- no sound track", flush=True); return False
    has_video = probe("v")
    thumb = f"{W}/{vid}.jpg"
    if not os.path.exists(thumb) and imgs: ff("-i", imgs[0], "-frames:v", "1", thumb)
    ff("-i", src, "-vn", "-ac", "2", "-ar", "44100", f"{d}/a.wav")
    run(sys.executable, "-m", "demucs", "--two-stems=vocals", "-n", "htdemucs", "-d", "cpu", "-o", d, f"{d}/a.wav")
    sep = f"{d}/htdemucs/a"
    ff("-i", f"{sep}/vocals.wav", "-ac", "1", "-ar", "24000", f"{d}/voice_in.wav")
    vc.convert(f"{d}/voice_in.wav", W + "/ref.wav", f"{d}/voice_out.wav")
    ff("-i", f"{d}/voice_out.wav", "-i", f"{sep}/no_vocals.wav", "-filter_complex", "[0:a]aresample=44100,equalizer=f=1000:t=q:w=1.4:g=-4,equalizer=f=450:t=q:w=1.2:g=-2,volume=1.6[v];[1:a]volume=0.8[m];[v][m]amix=inputs=2:duration=longest:normalize=0[o]", "-map", "[o]", f"{d}/mix.wav")
    out = os.path.join(OUT, vid + ".mp4")
    if has_video:
        ff("-i", src, "-i", f"{d}/mix.wav", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out)
        ff("-ss", "1", "-i", src, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "6", os.path.join(OUT, vid + ".jpg"))   # small poster: the grid shows it ~200px wide
    else:   # photo/slideshow post: show its cover picture under the new voice
        if not os.path.exists(thumb): ff("-f", "lavfi", "-i", "color=c=0x14081f:s=720x1280", "-frames:v", "1", thumb)
        ff("-loop", "1", "-i", thumb, "-i", f"{d}/mix.wav", "-vf", "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=0x14081f,format=yuv420p", "-c:v", "libx264", "-tune", "stillimage", "-preset", "veryfast", "-r", "24", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out)
        ff("-i", thumb, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "6", os.path.join(OUT, vid + ".jpg"))
    title = (e.get("title") or e.get("description") or "").strip().split("\n")[0][:90]
    man["videos"] = [v for v in man["videos"] if v.get("id") != vid] + [{"id": vid, "file": vid + ".mp4", "poster": vid + ".jpg", "title": title, "added": datetime.datetime.utcfromtimestamp(e.get("timestamp") or 0).isoformat() if e.get("timestamp") else datetime.datetime.utcnow().isoformat()}]
    return True


n = 0
for e in todo:
    try:
        n += bool(dub(e))
    except Exception as x:
        print("failed", e["id"], x, flush=True)
    shutil.rmtree(f"{W}/{e['id']}", ignore_errors=True)
    for p in glob.glob(f"{W}/{e['id']}.*"): os.remove(p)
    if a.test and n: break
if todo and not n: sys.exit("nothing could be dubbed")

man["videos"].sort(key=lambda v: v.get("added", ""), reverse=True); man["updated"] = datetime.datetime.utcnow().isoformat()
if not a.test: json.dump(man, open(man_p, "w"), indent=2)
print("done:", n, "dubbed" + (" (test, not published)" if a.test else ""))
