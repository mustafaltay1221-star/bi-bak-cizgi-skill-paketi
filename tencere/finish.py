#!/usr/bin/env python3
"""Encode frames/ + mix_raw.wav -> out/<slug>.mp4 and run QA.   python3 finish.py <slug> [step]
step 2 = only every 2nd frame was rendered (15 fps drawing, still a 30 fps file)."""
import subprocess, sys, re, os, glob
slug = sys.argv[1]; step = int(sys.argv[2]) if len(sys.argv) > 2 else 1
run = lambda *a: subprocess.run(a, capture_output=True, text=True, encoding="utf-8", errors="replace")
def must(*a):
    r = run(*a)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return r
os.makedirs("out", exist_ok=True); out = f"out/{slug}.mp4"
fs = sorted(glob.glob("frames/f*.jpg")); nums = [int(re.search(r"f(\d+)\.jpg", f)[1]) for f in fs]
if step > 1: nums = [n for n in nums if n % step == 0]
want = list(range(0, nums[-1] + 1, step)); miss = sorted(set(want) - set(nums))
if miss: sys.exit(f"missing frames: {len(miss)}, first {miss[:10]}")
open("frames.txt", "w").write("".join(f"file 'frames/f{n:04d}.jpg'\nduration {step/30:.6f}\n" for n in nums) + f"file 'frames/f{nums[-1]:04d}.jpg'\n")
loud = lambda f: float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run("ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-").stderr)[-1])
gain = -14 - loud("mix_raw.wav")
total = float(must("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "mix_raw.wav").stdout)
must("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "frames.txt", "-i", "mix_raw.wav", "-map", "0:v", "-map", "1:a", "-vf", "fps=30,format=yuv420p", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", "-ac", "2", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", "-movflags", "+faststart", out)
print(must("ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames", "-of", "compact", out).stdout)
q = run("ffmpeg", "-hide_banner", "-i", out, "-vf", "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05", "-an", "-f", "null", "-").stderr
bad = re.findall(r"(?:freeze_start|black_start).*", q); print("frozen/black:", bad or "none"); print("loudness:", loud(out), "LUFS")
must("ffmpeg", "-v", "error", "-y", "-i", out, "-vf", "fps=2,scale=180:-1,tile=12x8", "-frames:v", "1", "out/qa.jpg"); print("look at out/qa.jpg ->", out)
