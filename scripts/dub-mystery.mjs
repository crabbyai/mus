// Re-voices every video in portfolio/mystery/originals/ with Adeel's voice (ElevenLabs speech-to-speech),
// keeps the original picture (and the creator's watermark), and writes portfolio/mystery/dubbed/ + manifest.json.
// Needs: ELEVENLABS_API_KEY, and either ELEVENLABS_VOICE_ID or a voice sample at portfolio/mystery/voice/adeel.(mp3|m4a|wav).
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, parse } from "node:path";

const ROOT = "portfolio/mystery", ORIG = join(ROOT, "originals"), OUT = join(ROOT, "dubbed"), TMP = "/tmp/dub";
const KEY = process.env.ELEVENLABS_API_KEY; if (!KEY) { console.error("Missing ELEVENLABS_API_KEY"); process.exit(1); }
const API = "https://api.elevenlabs.io/v1", H = { "xi-api-key": KEY };
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const ff = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);

async function voiceId() {
  if (process.env.ELEVENLABS_VOICE_ID) return process.env.ELEVENLABS_VOICE_ID;
  const dir = join(ROOT, "voice"), sample = existsSync(dir) && readdirSync(dir).find((f) => /\.(mp3|m4a|wav)$/i.test(f));
  if (!sample) throw new Error("Add ELEVENLABS_VOICE_ID or a voice sample in portfolio/mystery/voice/");
  const fd = new FormData(); fd.append("name", "Adeel Rahman"); fd.append("files", new Blob([readFileSync(join(dir, sample))]), sample);
  const r = await fetch(API + "/voices/add", { method: "POST", headers: H, body: fd }); const j = await r.json();
  if (!r.ok) throw new Error("Voice clone failed: " + JSON.stringify(j));
  console.log("Created voice", j.voice_id, "(save it as the ELEVENLABS_VOICE_ID secret to reuse it)"); return j.voice_id;
}
async function post(path, file, extra = {}) {
  const fd = new FormData(); fd.append("audio", new Blob([readFileSync(file)]), "a.mp3"); for (const k in extra) fd.append(k, extra[k]);
  const r = await fetch(API + path, { method: "POST", headers: H, body: fd });
  if (!r.ok) throw new Error(path + " failed: " + r.status + " " + (await r.text()).slice(0, 300));
  return Buffer.from(await r.arrayBuffer());
}

const vid = await voiceId();
const manifestPath = join(ROOT, "manifest.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { creator: "@revivalofwisdom3", videos: [] };
const done = new Set(manifest.videos.map((v) => v.file));
for (const f of readdirSync(ORIG).filter((f) => /\.(mp4|mov|webm)$/i.test(f)).sort()) {
  const name = parse(f).name + ".mp4"; if (done.has(name) && existsSync(join(OUT, name))) continue;
  console.log("Dubbing", f);
  const src = join(ORIG, f), a = join(TMP, "a.mp3"), voice = join(TMP, "voice.mp3"), clean = join(TMP, "clean.mp3"), poster = join(OUT, parse(f).name + ".jpg");
  ff(["-i", src, "-vn", "-ac", "1", "-ar", "44100", "-b:a", "128k", a]);
  // keep only the speaking voice, re-voice it, then put it back under the original picture
  writeFileSync(clean, await post("/audio-isolation", a));
  writeFileSync(voice, await post("/speech-to-speech/" + vid + "?output_format=mp3_44100_128", clean, { model_id: "eleven_multilingual_sts_v2", remove_background_noise: "true" }));
  ff(["-i", src, "-i", voice, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", join(OUT, name)]);
  ff(["-ss", "1", "-i", src, "-frames:v", "1", "-q:v", "5", poster]);
  manifest.videos = manifest.videos.filter((v) => v.file !== name);
  manifest.videos.push({ file: name, poster: parse(f).name + ".jpg", title: parse(f).name.replace(/[-_]+/g, " "), added: new Date(statSync(src).mtimeMs).toISOString() });
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}
manifest.videos.sort((x, y) => (y.added || "").localeCompare(x.added || ""));
manifest.updated = new Date().toISOString();
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log("Done:", manifest.videos.length, "videos");
