"""Verify both grids and build an offline file and, optionally, the website assets."""
from argparse import ArgumentParser
import json
from pathlib import Path
import shutil

from check import ROOT, replay

NAME = "emergent-mathematics"
URL = "https://polylabs-research.net/" + NAME


def read(file):
    return (ROOT / file).read_text(encoding="utf-8")


def build(site=None):
    data = json.dumps(replay(), separators=(",", ":"))
    script = read("lab.js").replace("/* EXAMPLES */ {}", data)
    body, css = read("page.html"), read("lab.css")
    pdf = f"assets/{NAME}/summary.pdf"
    if site:
        assets = site / "public/assets"
        if not (site / "src").is_dir() or not (assets / "js").is_dir():
            raise ValueError("The site must have src/ and public/assets/js/ directories.")
        (site / "src" / (NAME + ".html")).write_text(body, encoding="utf-8")
        (assets / (NAME + ".css")).write_text(css, encoding="utf-8")
        (assets / "js" / (NAME + ".js")).write_text(script, encoding="utf-8")
        (assets / NAME).mkdir(exist_ok=True)
        shutil.copyfile(ROOT / "summary.pdf", site / "public" / pdf)
    # The single HTML file has no network dependencies. Only reference links go online.
    body = body.replace(pdf, "https://polylabs-research.net/" + pdf)
    body = body.replace('<div class="quick-links">', f'<div class="quick-links"><a href="{URL}">Live page ↗</a>', 1)
    document = f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Emergent Mathematics · PolyLabs Research</title>
<style>
{read('offline.css')}
{css}</style>
</head>
<body>
{body}<script>
{script}</script>
</body></html>
"""
    (ROOT / "explore.html").write_text(document, encoding="utf-8")
    print("Wrote explore.html")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, help="Optional local copy of the site source tree")
    build(parser.parse_args().site)
