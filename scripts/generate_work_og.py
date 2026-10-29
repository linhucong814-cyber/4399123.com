"""Generate 1200x630 share cards for works -> public/assets/works/og/<slug>.jpg (+ index.json)

Card = the work's icon + title + summary + category + 4399123 branding, laid out in HTML and
rendered with headless Chrome (fonts: Noto Sans CJK), then saved as JPEG via Pillow.

Usage: python3 scripts/generate_work_og.py works.json [slug ...]
  works.json: [{"slug","title","summary","categoryLabel","coverUrl"}, ...] (e.g. /api/works output)
Only works whose coverUrl is a file under public/ get a card; the backend and prerender fall back
to the work cover / site card for the rest (index.json lists the slugs that have a card).
"""
import html
import json
import os
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
OUT = os.path.join(PUBLIC, "assets", "works", "og")
LOGO = os.path.join(PUBLIC, "assets", "brand", "4399123-domain-logo-transparent.png")
CHROME = os.environ.get("CHROME", "google-chrome")

PAGE = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
*{{margin:0;box-sizing:border-box}}
html,body{{width:1200px;height:630px;overflow:hidden}}
body{{font-family:"Noto Sans CJK SC","Noto Sans SC",sans-serif;background:#f4f1e6;color:#1d2b25;position:relative}}
.bg{{position:absolute;inset:0;background:radial-gradient(circle at 18% 30%,#dcefd9 0,#f4f1e6 55%),#f4f1e6}}
.bar{{position:absolute;left:0;top:0;bottom:0;width:18px;background:#1e6f5c}}
.icon{{position:absolute;left:84px;top:115px;width:400px;height:400px;border-radius:64px;overflow:hidden;
  box-shadow:0 24px 50px rgba(30,60,40,.28),0 0 0 8px #fff}}
.icon img{{width:100%;height:100%;object-fit:cover;display:block}}
.txt{{position:absolute;left:552px;right:64px;top:92px}}
.chip{{display:inline-block;font-size:28px;font-weight:700;color:#1e6f5c;background:#dcefd9;border-radius:999px;padding:6px 22px}}
h1{{font-size:{tsize}px;line-height:1.15;font-weight:900;margin:26px 0 22px;letter-spacing:1px}}
p{{font-size:32px;line-height:1.5;color:#3c4a43;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}}
.foot{{position:absolute;left:552px;right:64px;bottom:54px;display:flex;align-items:center;gap:18px;font-size:28px;color:#1e6f5c;font-weight:700}}
.foot img{{height:58px}}
.foot span{{color:#6b776f;font-weight:500}}
</style></head><body><div class="bg"></div><div class="bar"></div>
<div class="icon"><img src="{icon}"></div>
<div class="txt"><span class="chip">{cat}</span><h1>{title}</h1><p>{summary}</p></div>
<div class="foot"><img src="{logo}"><span>4399123.com · 点开即玩</span></div>
</body></html>"""


def card(work, tmp):
    icon = os.path.join(PUBLIC, work["coverUrl"].lstrip("/"))
    title = work["title"]
    tsize = 76 if len(title) <= 7 else 64 if len(title) <= 10 else 52
    page = PAGE.format(
        icon="file://" + icon, logo="file://" + LOGO, tsize=tsize,
        cat=html.escape(work.get("categoryLabel") or "作品"), title=html.escape(title),
        summary=html.escape(work.get("summary") or ""),
    )
    src = os.path.join(tmp, work["slug"] + ".html")
    shot = os.path.join(tmp, work["slug"] + ".png")
    with open(src, "w", encoding="utf-8") as fh:
        fh.write(page)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                    "--allow-file-access-from-files", "--force-device-scale-factor=1",
                    "--window-size=1200,630", f"--screenshot={shot}", "file://" + src],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
    img = Image.open(shot).convert("RGB").crop((0, 0, 1200, 630))
    img.save(os.path.join(OUT, work["slug"] + ".jpg"), quality=88, optimize=True, progressive=True)


def main():
    works = json.load(open(sys.argv[1], encoding="utf-8"))
    works = works.get("works", works) if isinstance(works, dict) else works
    only = set(sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    done = []
    with tempfile.TemporaryDirectory() as tmp:
        for work in works:
            slug = work["slug"]
            cover = (work.get("coverUrl") or "")
            if not cover.startswith("/assets/") or not os.path.isfile(os.path.join(PUBLIC, cover.lstrip("/"))):
                continue
            if not only or slug in only:
                card(work, tmp)
            done.append(slug)
    existing = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith(".jpg"))
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as fh:
        json.dump({"slugs": existing}, fh, ensure_ascii=False, indent=0)
        fh.write("\n")
    print(f"{len(done)} cards ({len(existing)} in index.json) -> {OUT}")


if __name__ == "__main__":
    main()
