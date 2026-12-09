"""Mystery page videos: download @revivalofwisdom3's TikToks with their ORIGINAL sound and host them on the site.
No voice changing. Every video is a real file in portfolio/mystery/videos/<id>.mp4 (+ <id>.jpg poster), so the
page plays and downloads from pakistani.luxury, never streams from TikTok.
  - backfills every video already listed in manifest.json that has no downloaded file yet
  - adds up to --max new videos from the profile each run
  - removes the old AI-voiced copies (portfolio/mystery/dubbed/)"""
import argparse, datetime, glob, json, os, shutil, subprocess, sys
UTC = datetime.timezone.utc
def now(): return datetime.datetime.now(UTC).replace(tzinfo=None)

ap = argparse.ArgumentParser()
ap.add_argument("--max", type=int, default=6, help="new videos per run")
ap.add_argument("--profile", default="https://www.tiktok.com/@revivalofwisdom3")
a = ap.parse_args()

ROOT = "portfolio/mystery"; OUT = os.path.join(ROOT, "videos"); W = "/tmp/mysterywork"
os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True)
IMG = (".jpg", ".jpeg", ".png", ".webp", ".image")


def run(*c, **k):
    print("+", " ".join(c)[:220], flush=True)
    return subprocess.run(c, check=True, **k)


def ff(*c): run("ffmpeg", "-y", "-loglevel", "error", *c)


def probe(path, kind, field="codec_name"):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", kind, "-show_entries", "stream=" + field,
                        "-of", "csv=p=0", path], capture_output=True, text=True)
    return r.stdout.strip().split("\n")[0].strip(",") if r.stdout.strip() else ""


man_p = os.path.join(ROOT, "manifest.json")
man = json.load(open(man_p)) if os.path.exists(man_p) else {"creator": "@revivalofwisdom3", "videos": []}
for v in man["videos"]:   # old AI-voiced entries: forget the voiced file, keep id/title/date so the original is fetched
    if not str(v.get("video", "")).startswith("videos/"):
        v.pop("file", None); v.pop("poster", None); v.pop("video", None)


def have(v): return v.get("video") and os.path.exists(os.path.join(ROOT, v["video"]))


def fetch(vid, url):
    """Download one TikTok with its own sound -> videos/<id>.mp4 (H.264/AAC, web-ready) + videos/<id>.jpg."""
    for p in glob.glob(f"{W}/{vid}.*"): os.remove(p)
    run("yt-dlp", "-q", "--no-warnings", "-S", "vcodec:h264,res:720,ext:mp4:m4a", "-f", "bv*+ba/b/ba",
        "--merge-output-format", "mp4", "--write-thumbnail", "--convert-thumbnails", "jpg",
        "-o", f"{W}/{vid}.%(ext)s", url)
    files = glob.glob(f"{W}/{vid}.*")
    media = sorted([p for p in files if not p.lower().endswith(IMG)], key=lambda p: not p.endswith(".mp4"))
    imgs = [p for p in files if p.lower().endswith(IMG)]
    if not media: print("skip", vid, "- nothing downloadable", flush=True); return None
    src = media[0]; out = os.path.join(OUT, vid + ".mp4"); poster = os.path.join(OUT, vid + ".jpg")
    vcodec, acodec = probe(src, "v"), probe(src, "a")
    thumb = f"{W}/{vid}.jpg"
    if not os.path.exists(thumb) and imgs: ff("-i", imgs[0], "-frames:v", "1", thumb)
    amap = (["-map", "0:a:0", "-c:a", "copy"] if acodec == "aac" else ["-map", "0:a:0", "-c:a", "aac", "-b:a", "128k"]) if acodec else []
    if vcodec and vcodec != "mjpeg" and vcodec != "png":
        if vcodec == "h264" and os.path.getsize(src) <= 9 * 1024 * 1024:   # already web-ready: keep the original quality
            ff("-i", src, "-map", "0:v:0", "-c:v", "copy", *amap, "-movflags", "+faststart", out)
        else:   # H.265 / very large: re-encode so every browser plays it and the site stays light
            ff("-i", src, "-map", "0:v:0", *amap[:2], "-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-preset", "veryfast",
               "-crf", "26", "-pix_fmt", "yuv420p", *(["-c:a", "aac", "-b:a", "128k"] if acodec else []), "-movflags", "+faststart", out)
        for ss in ("1", "0"):   # poster frame (very short clips: the first frame)
            if not os.path.exists(poster):
                try: ff("-ss", ss, "-i", out, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "6", poster)
                except subprocess.CalledProcessError: pass
    elif acodec:   # photo / slideshow post: its cover picture with the original sound
        if not os.path.exists(thumb): ff("-f", "lavfi", "-i", "color=c=0x14081f:s=720x1280", "-frames:v", "1", thumb)
        ff("-loop", "1", "-i", thumb, "-i", src, "-map", "0:v", "-map", "1:a:0",
           "-vf", "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=0x14081f,format=yuv420p",
           "-c:v", "libx264", "-tune", "stillimage", "-preset", "veryfast", "-r", "24", "-c:a", "aac", "-b:a", "128k",
           "-shortest", "-movflags", "+faststart", out)
        ff("-i", thumb, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "6", poster)
    else:
        print("skip", vid, "- no video or sound", flush=True); return None
    return {"video": "videos/" + vid + ".mp4", "poster": "videos/" + vid + ".jpg",
            "mb": round(os.path.getsize(out) / 1048576, 1)}


def stamp(e):
    t = e.get("timestamp")
    return (datetime.datetime.fromtimestamp(t, UTC).replace(tzinfo=None) if t else now()).isoformat(timespec="seconds")


# 1. videos already on the page that have no downloaded original yet
todo = [(v, None) for v in man["videos"] if not have(v)]
# 2. new videos on the profile
try:
    info = json.loads(run("yt-dlp", "--flat-playlist", "-J", "--playlist-end", str(max(a.max * 3, 12)), a.profile,
                          capture_output=True, text=True).stdout)
    known = {v.get("id") for v in man["videos"]}
    new = [e for e in info.get("entries", []) if e.get("id") and e["id"] not in known][: a.max]
    for e in new:
        v = {"id": e["id"], "title": (e.get("title") or e.get("description") or "").strip().split("\n")[0][:90], "added": stamp(e)}
        man["videos"].append(v); todo.append((v, e))
except Exception as x:
    print("could not list the profile:", x, flush=True)
print("to download:", [v["id"] for v, _ in todo], flush=True)

ok = fail = 0
for v, e in todo:
    url = (e or {}).get("url") or f"{a.profile}/video/{v['id']}"
    try:
        got = fetch(v["id"], url)
    except Exception as x:
        print("failed", v["id"], x, flush=True); got = None
    if got:
        v.update(got); v["url"] = f"{a.profile}/video/{v['id']}"; v.pop("tries", None); ok += 1
    else:
        v["tries"] = v.get("tries", 0) + 1; fail += 1
    for p in glob.glob(f"{W}/{v['id']}.*"): os.remove(p)

# give up on videos that failed 4 runs in a row (deleted or private on TikTok)
man["videos"] = [v for v in man["videos"] if have(v) or v.get("tries", 0) < 4]
# files no longer listed
listed = {os.path.basename(v["video"]) for v in man["videos"] if have(v)} | {os.path.basename(v["poster"]) for v in man["videos"] if have(v)}
for p in glob.glob(os.path.join(OUT, "*")):
    if os.path.basename(p) not in listed and not p.endswith(".gitkeep"): os.remove(p)
# the old AI-voiced copies go
shutil.rmtree(os.path.join(ROOT, "dubbed"), ignore_errors=True)

man["videos"].sort(key=lambda v: v.get("added", ""), reverse=True)
man["updated"] = now().isoformat(timespec="seconds")
json.dump(man, open(man_p, "w"), indent=2)
print(f"done: {ok} downloaded, {fail} failed, {sum(1 for v in man['videos'] if have(v))} on the page")
if todo and not ok: sys.exit("nothing could be downloaded")
