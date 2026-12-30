"""videolar.json -> out/: upload list (html, copy buttons) + MP4s named after their titles. Skips the ones already on YouTube."""
import json, os, re, shutil, html
from datetime import datetime
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, "..", ".."); O = f"{D}/out"; os.makedirs(O, exist_ok=True)
YUKLENDI = {"sogan", "yeniyil", "tencere", "mart", "oyun", "emu", "esneme", "kart", "maraton", "tuyler", "pacman", "dans", "cim", "ucak"}
AY = {12: "Aralık", 1: "Ocak"}
css = re.search(r"<style>.*?</style>", open(f"{O}/yukleme-listesi.html").read(), re.S)[0] if os.path.exists(f"{O}/yukleme-listesi.html") else "<style>body{font:16px system-ui;max-width:760px;margin:auto;padding:24px}textarea{width:100%}</style>"
L = [v for v in json.load(open(f"{D}/videolar.json")) if v["ad"] not in YUKLENDI]
e = html.escape; s = ""
def alan(ad, t, n): return f'<label>{ad}</label><textarea readonly rows="{n}">{e(t)}</textarea><button>Kopyala</button>'
for i, v in enumerate(L, 1):
    f = re.sub(r"\s+", " ", re.sub(r"[^\w\s,'-]", "", v["baslik"])).strip() + ".mp4"
    src = os.path.join(R, v["dosya"])
    if not os.path.exists(f"{O}/{f}"): shutil.copy(src, f"{O}/{f}")
    assert os.path.getsize(src) == os.path.getsize(f"{O}/{f}"), f
    t = datetime.fromisoformat(v["yayin"])
    s += f'<section><h2>{i}. {e(v["baslik"])}</h2><p>Dosya: <b>{e(f)}</b><br>Yayın: <b>{t.day} {AY[t.month]} {t.year}, {t:%H.%M}</b></p>' + alan("Başlık", v["baslik"], 1) + alan("Açıklama", v["aciklama"], 9) + alan("Etiketler", ", ".join(v["etiket"]), 2) + alan("Sabit yorum (yayınlanınca)", v["yorum"], 2) + "</section>"
    print(i, v["yayin"][:16], f)
js = "document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const t=b.previousElementSibling;t.select();try{await navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}b.textContent='Kopyalandı';setTimeout(()=>b.textContent='Kopyala',1500)})"
open(f"{O}/yukleme-listesi.html", "w").write(f'<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bi Bak yükleme listesi</title>{css}<h1>Bi Bak yükleme listesi</h1><p>{len(L)} video, yayın sırasıyla. Saatler Türkiye saati.</p>{s}<script>{js}</script></html>')
