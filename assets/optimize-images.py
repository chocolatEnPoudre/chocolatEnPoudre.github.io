#!/usr/bin/env python3
"""
OPTIMISEUR DE MINIATURES
À mettre dans le dossier assets/ puis à lancer dans ce dossier :   python optimize-images.py

Pour chaque image (.png / .jpg / .jpeg) du dossier, il crée :
  NOM.webp       taille d'origine (jamais agrandie, 1280 px de large au maximum), qualité 90  -> agrandissement
  NOM.960.webp   versions réduites pour la grille : le navigateur prend
  NOM.640.webp   la plus adaptée à l'écran
Les .webp déjà présents reçoivent seulement leurs versions réduites manquantes.
Rien n'est supprimé, et ce qui est déjà à jour n'est pas refait.   Option : --force pour tout refaire.
À la fin, il affiche la ligne à coller dans data.js pour chaque miniature qui n'y figure pas encore.
"""
import os, re, subprocess, sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("Installation de Pillow (une seule fois)...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow"])
    from PIL import Image

HERE = Path(__file__).resolve().parent
FORCE = "--force" in sys.argv
WIDTHS = (960, 640)          # versions réduites (doit correspondre à imgWidths dans data.js)
FULL_MAX = 1280              # largeur maximale de la version pleine taille
Q_FULL, Q_SMALL = 90, 82     # qualité WebP

data_js = HERE.parent / "data.js"
data = data_js.read_text(encoding="utf-8") if data_js.exists() else None


def to_save(out, src):
    return FORCE or not out.exists() or out.stat().st_mtime < src.stat().st_mtime


def save(im, out, quality):
    im.save(out, "WEBP", quality=quality, method=6)
    print(f"  {out.name:<36} {im.width}x{im.height}   {out.stat().st_size // 1024} Ko")


def resized(im, width):
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


created, missing = 0, []
for src in sorted(HERE.iterdir()):
    ext = src.suffix.lower()
    if ext in (".png", ".jpg", ".jpeg"):
        full = src.with_suffix(".webp")
    elif ext == ".webp" and not re.search(r"\.\d+$", src.stem):
        if any((HERE / (src.stem + e)).exists() for e in (".png", ".jpg", ".jpeg")):
            continue                                   # déjà traité à partir de son image d'origine
        full = src
    else:
        continue

    printed = False
    im = Image.open(src)
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGB")
    if src != full:                                    # image d'origine -> version pleine taille
        base = im if im.width <= FULL_MAX else resized(im, FULL_MAX)
        if to_save(full, src):
            print(src.name); printed = True
            save(base, full, Q_FULL)
            created += 1
    else:
        base = im
    for w in WIDTHS:
        out = full.with_name(f"{full.stem}.{w}.webp")
        if w < base.width and to_save(out, src):
            if not printed:
                print(src.name); printed = True
            save(resized(base, w), out, Q_SMALL)
            created += 1
    if data is not None and f'"{src.stem}.' not in data:
        missing.append(src.stem + (src.suffix if src != full else ".png"))

print(f"\nTerminé : {created} fichier(s) créé(s)." if created else "\nTout est déjà à jour.")
if missing:
    print("\nÀ coller en haut de MINIATURES dans data.js (complète creator et title) :")
    for f in missing:
        print(f'  {{ file: "{f}", creator: "", title: "" }},')
if sys.platform == "win32" and "PROMPT" not in os.environ:   # lancé par double-clic : on laisse la fenêtre ouverte
    input("\nAppuie sur Entrée pour fermer.")
