"""yayin/videolar.json -> yayin/<sira>-<ad>.md : title, description, tags, pinned comment for each video."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
for v in json.load(open(f"{D}/videolar.json")):
    assert len(v["baslik"]) <= 100 and len(",".join(v["etiket"])) <= 480, v["ad"]
    open(f"{D}/{v['ad']}.md", "w").write(f"# {v['baslik']}\n\n**Yayın:** {v['yayin']}\n**Dosya:** {v['dosya']}\n\n## Açıklama\n\n{v['aciklama']}\n\n## Etiketler\n\n{', '.join(v['etiket'])}\n\n## Sabit yorum\n\n{v['yorum']}\n")
print("ok")
