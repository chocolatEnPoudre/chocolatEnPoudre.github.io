#!/usr/bin/env python3
"""Convertit assets/*.png en .webp (1280 px max) : en général 10x plus léger, donc site bien plus rapide.
Usage :  pip install pillow   puis   python optimize-images.py   (à lancer à la racine du dépôt)
Ensuite, dans data.js, ajoute dans SITE :   imgExt: "webp",
Les .png d'origine ne sont pas supprimés : garde-les ou supprime-les une fois le site vérifié."""
from pathlib import Path
from PIL import Image

for p in sorted(Path("assets").glob("*.png")):
    out = p.with_suffix(".webp")
    im = Image.open(p).convert("RGB")
    if im.width > 1280:
        im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    im.save(out, "WEBP", quality=82, method=6)
    print(f"{p.name} -> {out.name} : {p.stat().st_size // 1024} Ko -> {out.stat().st_size // 1024} Ko")
